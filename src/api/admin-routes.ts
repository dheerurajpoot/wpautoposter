/**
 * Admin Panel API Routes.
 * Protected by requireAuth + requireAdmin.
 */

import { Router, Request, Response } from 'express';
import { requireAuth, requireAdmin } from './auth-routes';
import { tenantStore } from '../services/tenant-store';
import { cryptoService } from '../services/crypto-service';
import { logger } from '../logger';
import { loadConfig, type PipelineConfig } from '../config';
import { runKeywordJob } from '../runner';
import { WpClient, formatWpErrorMessage } from '../services/wp-client';
import { getNextRunTime } from '../services/saas-scheduler';
import { normalizeSiteUrl } from '../services/site-branding';
import { normalizeBlogpostSubtype } from '../types';

export const adminRouter = Router();
adminRouter.use(requireAuth);
adminRouter.use(requireAdmin);

// ── ADMIN UNIFIED COMMAND CENTER OVERVIEW ───────────────────────────

adminRouter.get(['/overview', '/dashboard-overview'], async (_req: Request, res: Response) => {
    try {
        const [metrics, allUsers, recentRuns, pendingCrypto, activeAutomated, allSites, supportData] = await Promise.all([
            tenantStore.getAdminMetrics().catch(() => ({})),
            tenantStore.getAllProfiles().catch(() => []),
            tenantStore.getGlobalPipelineRuns(20).catch(() => []),
            tenantStore.getPendingCryptoPayments().catch(() => []),
            tenantStore.getActiveAutomatedUserSettings().catch(() => []),
            tenantStore.getAllSitesAdmin().catch(() => []),
            tenantStore.getAllSupportTicketsAdmin().catch(() => ({
                tickets: [],
                stats: { total: 0, open: 0, inProgress: 0, answered: 0, resolved: 0, unreadByAdmin: 0 },
            })),
        ]);

        const totalUsers = allUsers.length;
        const paidUsers = allUsers.filter((u) => u.subscription_tier && u.subscription_tier !== 'free');
        const suspendedUsers = allUsers.filter((u) => u.is_suspended);
        const expiredUsers = allUsers.filter((u) => u.subscription_status === 'expired');
        const freeUsers = allUsers.filter((u) => !u.subscription_tier || u.subscription_tier === 'free');

        const planBreakdown = {
            free: freeUsers.length,
            starter: allUsers.filter((u) => u.subscription_tier === 'starter').length,
            pro: allUsers.filter((u) => u.subscription_tier === 'pro').length,
            agency: allUsers.filter((u) => u.subscription_tier === 'agency').length,
            custom: allUsers.filter((u) => u.subscription_tier === 'custom').length,
            expired: expiredUsers.length,
            suspended: suspendedUsers.length,
        };

        // Recent users (newest first)
        const recentUsers = [...allUsers]
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            .slice(0, 8);

        // Connected sites & active connection/publishing errors
        const connectedSites = allSites.filter((s: any) => Boolean(s.wp_base_url && String(s.wp_base_url).trim()));
        const erroredSites = connectedSites
            .filter((s: any) => Boolean(s.has_active_error) || !s.is_wp_configured)
            .slice(0, 5)
            .map((s: any) => ({
                id: s.id,
                name: s.name,
                wp_base_url: s.wp_base_url,
                user_full_name: s.user_full_name,
                user_email: s.user_email,
                user_tier: s.user_tier,
                is_wp_configured: Boolean(s.is_wp_configured),
                has_active_error: Boolean(s.has_active_error),
                latest_error: s.latest_error || (!s.is_wp_configured ? 'Missing WordPress credentials' : null),
                latest_error_at: s.latest_error_at || null,
            }));

        const siteStats = {
            connectedSites: connectedSites.length,
            healthySites: connectedSites.filter((s: any) => s.is_wp_configured && !s.has_active_error).length,
            erroredSites: connectedSites.filter((s: any) => Boolean(s.has_active_error) || !s.is_wp_configured).length,
            cronActiveSites: connectedSites.filter((s: any) => Boolean(s.is_automation_enabled)).length,
            plannedKeywords: connectedSites.reduce((sum: number, s: any) => sum + (Number(s.planned_keywords) || 0), 0),
            failedKeywords: connectedSites.reduce((sum: number, s: any) => sum + (Number(s.failed_keywords) || 0), 0),
        };

        // Run health stats
        const successfulRuns = recentRuns.filter((r) => r.status === 'success' || r.status === 'published' || r.status === 'drafted').length;
        const globalSuccessRate = recentRuns.length > 0 ? Math.round((successfulRuns / recentRuns.length) * 100) : 100;

        const mem = process.memoryUsage();
        const memoryUsageMB = Math.round(mem.rss / (1024 * 1024));

        res.json({
            metrics: {
                ...metrics,
                totalUsers,
                totalPaidUsers: paidUsers.length,
                totalFreeUsers: freeUsers.length,
                totalSuspendedUsers: suspendedUsers.length,
                activeAutomatedTenants: activeAutomated.length,
                pendingCryptoCount: pendingCrypto.length,
                globalSuccessRate,
            },
            planBreakdown,
            siteStats,
            supportStats: supportData.stats,
            erroredSites,
            recentTickets: (supportData.tickets || []).slice(0, 5),
            recentUsers,
            recentRuns,
            pendingCrypto: pendingCrypto.slice(0, 5),
            systemHealth: {
                databaseMode: tenantStore.isSupabase ? 'Supabase PostgreSQL Cloud' : 'SQLite Embedded Local',
                schedulerStatus: 'Active (24/7 Automated Multi-Tenant Loop)',
                nodeVersion: process.version,
                uptimeSeconds: Math.floor(process.uptime()),
                memoryUsageMB,
            },
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// ── USER MANAGEMENT ──────────────────────────────────────────────────

adminRouter.get('/users', async (_req: Request, res: Response) => {
    try {
        const users = await tenantStore.getAllProfilesWithDetails();
        res.json({ users });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.delete('/users/:userId', async (req: Request, res: Response) => {
    try {
        const adminUser = (req as any).user;
        const targetUserId = req.params.userId as string;

        if (!targetUserId) {
            res.status(400).json({ error: 'User ID is required' });
            return;
        }

        if (adminUser?.id === targetUserId) {
            res.status(400).json({ error: 'You cannot delete your own admin account.' });
            return;
        }

        const targetUser = await tenantStore.getProfile(targetUserId);
        if (!targetUser) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        await tenantStore.deleteUser(targetUserId);
        logger.info('Admin deleted user permanently', {
            adminId: adminUser?.id,
            deletedUserId: targetUserId,
            email: targetUser.email,
        });
        res.json({ ok: true, message: `User ${targetUser.email} has been permanently deleted.` });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/users/delete', async (req: Request, res: Response) => {
    try {
        const adminUser = (req as any).user;
        const { userId } = req.body;

        if (!userId) {
            res.status(400).json({ error: 'User ID is required' });
            return;
        }

        if (adminUser?.id === userId) {
            res.status(400).json({ error: 'You cannot delete your own admin account.' });
            return;
        }

        const targetUser = await tenantStore.getProfile(userId);
        if (!targetUser) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        await tenantStore.deleteUser(userId);
        logger.info('Admin deleted user permanently', {
            adminId: adminUser?.id,
            deletedUserId: userId,
            email: targetUser.email,
        });
        res.json({ ok: true, message: `User ${targetUser.email} has been permanently deleted.` });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.put('/users/:userId/plan', async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId as string;
        const { tier, quota } = req.body;
        if (!tier) {
            res.status(400).json({ error: 'Tier is required' });
            return;
        }

        const effectiveQuota =
            typeof quota === 'number'
                ? quota
                : tier === 'agency'
                ? 300
                : tier === 'pro'
                ? 100
                : tier === 'starter'
                ? 30
                : 3;

        await tenantStore.updateProfileTier(userId, tier, effectiveQuota);
        res.json({ ok: true, user: await tenantStore.getProfile(userId) });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/users/tier', async (req: Request, res: Response) => {
    try {
        const { userId, tier, bonusQuota } = req.body;
        if (!userId || !tier) {
            res.status(400).json({ error: 'userId and tier are required' });
            return;
        }

        const baseQuota =
            tier === 'agency'
                ? 300
                : tier === 'pro'
                ? 100
                : tier === 'starter'
                ? 30
                : 3;

        const effectiveQuota = baseQuota + (Number(bonusQuota) || 0);

        await tenantStore.updateProfileTier(userId, tier, effectiveQuota);
        res.json({ ok: true, user: await tenantStore.getProfile(userId) });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.put('/users/:userId/suspend', async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId as string;
        const { is_suspended } = req.body;
        await tenantStore.setUserSuspended(userId, Boolean(is_suspended));
        res.json({ ok: true, user: await tenantStore.getProfile(userId) });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/users/suspend', async (req: Request, res: Response) => {
    try {
        const { userId, suspend } = req.body;
        if (!userId) {
            res.status(400).json({ error: 'userId is required' });
            return;
        }
        await tenantStore.setUserSuspended(userId, Boolean(suspend));
        res.json({ ok: true, user: await tenantStore.getProfile(userId) });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// ── MANUAL USDT CRYPTO APPROVAL QUEUE ────────────────────────────────

adminRouter.get(['/crypto-approvals', '/crypto/pending'], async (_req: Request, res: Response) => {
    try {
        const pending = await tenantStore.getPendingCryptoPayments();
        const enriched = pending.map((p) => ({
            ...p,
            explorer_url: cryptoService.getExplorerUrl(p.crypto_network || 'TRC20', p.crypto_tx_hash || ''),
        }));
        res.json({ pending: enriched, payments: enriched });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/crypto/verify', async (req: Request, res: Response) => {
    try {
        const admin = (req as any).user;
        const { paymentId, approved, notes } = req.body;
        if (!paymentId) {
            res.status(400).json({ error: 'paymentId is required' });
            return;
        }

        if (approved) {
            await tenantStore.approveCryptoPayment(paymentId, admin.id, notes || 'Verified on blockchain explorer');
            res.json({ ok: true, message: 'Crypto payment approved and subscription activated successfully' });
        } else {
            await tenantStore.rejectCryptoPayment(paymentId, admin.id, notes || 'Invalid transaction hash or receipt');
            res.json({ ok: true, message: 'Payment rejected' });
        }
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/crypto-approvals/:paymentId/approve', async (req: Request, res: Response) => {
    try {
        const admin = (req as any).user;
        const paymentId = req.params.paymentId as string;
        const { notes } = req.body;

        await tenantStore.approveCryptoPayment(paymentId, admin.id, notes || 'Verified on blockchain explorer');
        res.json({ ok: true, message: 'Crypto payment approved and subscription activated successfully' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/crypto-approvals/:paymentId/reject', async (req: Request, res: Response) => {
    try {
        const admin = (req as any).user;
        const paymentId = req.params.paymentId as string;
        const { notes } = req.body;

        await tenantStore.rejectCryptoPayment(paymentId, admin.id, notes || 'Invalid transaction hash or receipt');
        res.json({ ok: true, message: 'Payment rejected' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// View and update deposit wallet addresses for USDT subscriptions
adminRouter.get('/crypto/wallets', (_req: Request, res: Response) => {
    res.json(cryptoService.getDepositInfo());
});

adminRouter.post('/crypto/wallets', (req: Request, res: Response) => {
    try {
        const { trc20Address, bep20Address } = req.body;
        if (!trc20Address && !bep20Address) {
            res.status(400).json({ error: 'At least one wallet address (TRC20 or BEP20) is required' });
            return;
        }
        cryptoService.updateDepositAddresses(trc20Address, bep20Address);
        res.json({
            ok: true,
            message: 'Official deposit wallet addresses updated successfully!',
            config: cryptoService.getDepositInfo(),
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// ── GLOBAL PROMPT TEMPLATES ──────────────────────────────────────────

adminRouter.get('/templates', async (_req: Request, res: Response) => {
    try {
        const templates = await tenantStore.getGlobalTemplates();
        res.json({ templates });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// ── GLOBAL KEYWORDS & SCHEDULES MANAGEMENT ───────────────────────────

adminRouter.get('/keywords', async (req: Request, res: Response) => {
    try {
        const userId = typeof req.query.userId === 'string' ? req.query.userId : undefined;
        const projectId = typeof req.query.projectId === 'string' ? req.query.projectId : undefined;
        const status = typeof req.query.status === 'string' ? req.query.status : undefined;
        const cluster = typeof req.query.cluster === 'string' ? req.query.cluster : undefined;
        const search = typeof req.query.search === 'string' ? req.query.search : undefined;
        const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 1000;
        const offset = req.query.offset ? parseInt(String(req.query.offset), 10) : 0;

        const data = await tenantStore.getAllKeywordsAdmin({
            userId,
            projectId,
            status,
            cluster,
            search,
            limit,
            offset,
        });

        // Attach computed next_run_at for planned keywords whose site has automation enabled
        const nextRunCache = new Map<string, string>();
        const enrichedItems = data.items.map((item) => {
            let next_run_at: string | null = null;
            if ((item.status || 'planned') === 'planned' && item.is_automation_enabled) {
                const cacheKey = `${item.cron_schedule}::${item.cron_timezone}`;
                if (!nextRunCache.has(cacheKey)) {
                    nextRunCache.set(cacheKey, getNextRunTime(item.cron_schedule || '0 6 * * *', item.cron_timezone || 'Asia/Kolkata') || '');
                }
                next_run_at = nextRunCache.get(cacheKey) || null;
            }
            return {
                ...item,
                next_run_at,
            };
        });

        res.json({
            items: enrichedItems,
            total: data.total,
            stats: data.stats,
            users: data.users,
            projects: data.projects,
        });
    } catch (err: any) {
        logger.error('Admin GET /keywords failed', { error: err?.message });
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/keywords', async (req: Request, res: Response) => {
    try {
        const {
            user_id,
            project_id,
            keyword,
            canonical_category,
            suggested_tags,
            cluster,
            notes,
            content_type,
            blogpost_subtype,
            funnel_stage,
            class_hint,
            priority,
            status,
        } = req.body;

        if (!user_id) {
            res.status(400).json({ error: 'Target user_id is required' });
            return;
        }
        if (!keyword || !String(keyword).trim()) {
            res.status(400).json({ error: 'Keyword text is required' });
            return;
        }

        const targetProfile = await tenantStore.getProfile(user_id);
        if (!targetProfile) {
            res.status(404).json({ error: 'Target user not found' });
            return;
        }

        const effectiveProject = await tenantStore.getEffectiveProject(user_id, project_id || undefined);
        const created = await tenantStore.addKeyword(user_id, {
            project_id: effectiveProject.id,
            keyword: String(keyword).trim(),
            canonical_category: canonical_category ? String(canonical_category).trim() : null,
            suggested_tags: suggested_tags ? String(suggested_tags).trim() : null,
            cluster: cluster ? String(cluster).trim() : '',
            notes: notes ? String(notes).trim() : null,
            content_type: content_type || 'BlogPost',
            blogpost_subtype: blogpost_subtype || 'Guide',
            funnel_stage: funnel_stage || 'TOFU',
            class_hint: class_hint || 'B',
            priority: priority !== undefined ? Number(priority) : 1,
            status: status || 'planned',
        });

        logger.info('Admin added keyword for tenant', {
            adminId: (req as any).user?.id,
            targetUserId: user_id,
            projectId: effectiveProject.id,
            keyword: created.keyword,
        });

        res.json({ ok: true, keyword: created });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.put('/keywords/:id', async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const existing = await tenantStore.getKeywordByIdAdmin(id);
        if (!existing) {
            res.status(404).json({ error: 'Keyword not found' });
            return;
        }

        const {
            keyword,
            canonical_category,
            suggested_tags,
            cluster,
            notes,
            content_type,
            blogpost_subtype,
            funnel_stage,
            class_hint,
            priority,
            status,
            last_error,
            clear_error,
        } = req.body;

        const updateFields: Record<string, any> = {};
        if (keyword !== undefined) updateFields.keyword = String(keyword).trim();
        if (canonical_category !== undefined) updateFields.canonical_category = canonical_category ? String(canonical_category).trim() : null;
        if (suggested_tags !== undefined) updateFields.suggested_tags = suggested_tags ? String(suggested_tags).trim() : null;
        if (cluster !== undefined) updateFields.cluster = String(cluster).trim();
        if (notes !== undefined) updateFields.notes = notes ? String(notes).trim() : null;
        if (content_type !== undefined) updateFields.content_type = content_type;
        if (blogpost_subtype !== undefined) updateFields.blogpost_subtype = blogpost_subtype;
        if (funnel_stage !== undefined) updateFields.funnel_stage = funnel_stage;
        if (class_hint !== undefined) updateFields.class_hint = class_hint;
        if (priority !== undefined) updateFields.priority = Number(priority) || 1;
        if (status !== undefined) updateFields.status = status;
        if (clear_error || status === 'planned') {
            updateFields.last_error = null;
        } else if (last_error !== undefined) {
            updateFields.last_error = last_error;
        }

        await tenantStore.updateKeywordAdmin(id, updateFields);
        const updated = await tenantStore.getKeywordByIdAdmin(id);

        res.json({ ok: true, keyword: updated });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.delete('/keywords/:id', async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const existing = await tenantStore.getKeywordByIdAdmin(id);
        if (!existing) {
            res.status(404).json({ error: 'Keyword not found' });
            return;
        }
        await tenantStore.deleteKeywordAdmin(id);
        logger.info('Admin deleted keyword', { adminId: (req as any).user?.id, keywordId: id, keyword: existing.keyword });
        res.json({ ok: true });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/keywords/bulk', async (req: Request, res: Response) => {
    try {
        const { action, ids } = req.body as { action?: string; ids?: string[] };
        if (!action || !Array.isArray(ids) || ids.length === 0) {
            res.status(400).json({ error: 'action and non-empty ids array are required' });
            return;
        }

        let affected = 0;
        if (action === 'reset_planned') {
            affected = await tenantStore.bulkUpdateKeywordsAdmin(ids, { status: 'planned', last_error: null });
        } else if (action === 'pause') {
            affected = await tenantStore.bulkUpdateKeywordsAdmin(ids, { status: 'paused' });
        } else if (action === 'delete') {
            affected = await tenantStore.bulkDeleteKeywordsAdmin(ids);
        } else {
            res.status(400).json({ error: `Unsupported bulk action: ${action}` });
            return;
        }

        logger.info('Admin executed bulk keyword action', {
            adminId: (req as any).user?.id,
            action,
            requestedCount: ids.length,
            affected,
        });

        res.json({ ok: true, affected });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/keywords/:id/run', async (req: Request, res: Response) => {
    req.setTimeout(600_000);
    res.setTimeout(600_000);
    try {
        const id = req.params.id as string;
        const target = await tenantStore.getKeywordByIdAdmin(id);
        if (!target) {
            res.status(404).json({ ok: false, error: 'Keyword not found' });
            return;
        }

        const ownerId = target.user_id;
        const project = await tenantStore.getEffectiveProject(ownerId, target.project_id || undefined);
        const settings = await tenantStore.getUserSettings(ownerId);
        const config = loadConfig();

        const effectiveWpBase = normalizeSiteUrl(project.wp_base_url || settings.wp_base_url);
        const effectiveWpUser = project.wp_api_user || settings.wp_api_user;
        const effectiveWpPass = project.wp_app_password_encrypted || settings.wp_app_password_encrypted;

        if (!effectiveWpBase || !effectiveWpUser || !effectiveWpPass) {
            res.status(400).json({
                ok: false,
                error: `WordPress settings are incomplete for site "${project.name}". Missing URL, username, or Application Password.`,
            });
            return;
        }

        const configOverride: Partial<PipelineConfig> = {
            wpBaseUrl: effectiveWpBase,
            wpApiUser: effectiveWpUser,
            wpApplicationPassword: effectiveWpPass,
            publishPosture: (project.publish_posture as any) || (settings.publish_posture as any) || config.publishPosture || 'auto_publish',
        };

        const aiKey = project.ai_api_key_encrypted || settings.ai_api_key_encrypted;
        const aiProv = project.ai_provider || settings.ai_provider || config.aiProvider;
        if (aiKey) {
            configOverride.aiApiKey = aiKey;
            configOverride.aiProvider = aiProv;
        }

        // Pre-flight WordPress auth check
        const wpCheckClient = new WpClient({
            ...config,
            ...configOverride,
        } as PipelineConfig);
        const checkRes = await wpCheckClient.verifyCredentials();
        if (!checkRes.ok && (checkRes.status === 401 || checkRes.status === 403)) {
            const friendlyErr = formatWpErrorMessage(checkRes.error || `HTTP ${checkRes.status}`, effectiveWpUser);
            res.status(400).json({
                ok: false,
                code: 'WP_AUTH_FAILED',
                error: friendlyErr,
            });
            return;
        }

        await tenantStore.updateKeyword(target.id, ownerId, {
            status: 'in_progress',
            last_error: null,
            updated_at: new Date().toISOString(),
        });

        const start = Date.now();
        const customPrompts = await tenantStore.getUserCustomPromptsMap(ownerId, project.id);
        const runRes = await runKeywordJob(
            {
                keyword: target.keyword,
                contentType: target.content_type,
                classHint: target.class_hint,
                blogpostSubtype: normalizeBlogpostSubtype(target.blogpost_subtype) || 'Guide',
                canonicalCategory: target.canonical_category,
                cluster: target.cluster,
                suggestedTags: target.suggested_tags,
                customPrompts,
            },
            configOverride
        );

        const durationSeconds = Math.max(1, Math.floor((Date.now() - start) / 1000));
        const isWpSuccess = runRes.ok || (runRes.wp_post_id > 0 && runRes.final_status !== 'failed');

        if (!isWpSuccess) {
            const rawFailReason = runRes.failReason || (runRes.reasons && runRes.reasons.join(', ')) || 'Pipeline execution failed';
            const failReason = formatWpErrorMessage(rawFailReason, effectiveWpUser);
            await tenantStore.updateKeyword(target.id, ownerId, {
                status: 'failed',
                last_error: failReason,
                updated_at: new Date().toISOString(),
            });
            await tenantStore.recordPipelineRun({
                userId: ownerId,
                projectId: project.id,
                keywordId: target.id,
                keywordText: target.keyword,
                status: 'failed',
                wpPostId: 0,
                wpPostUrl: '',
                durationSeconds,
                failReasons: failReason,
            });
            res.status(502).json({
                ok: false,
                error: `Failed to publish to WordPress: ${failReason}`,
                reasons: runRes.reasons,
            });
            return;
        }

        const finalStatus = runRes.final_status === 'draft_wp' ? 'drafted' : 'published';
        await tenantStore.updateKeyword(target.id, ownerId, {
            status: finalStatus,
            wp_post_id: runRes.wp_post_id || null,
            published_url: runRes.published_url || null,
            last_error: null,
            updated_at: new Date().toISOString(),
        });
        await tenantStore.recordPipelineRun({
            userId: ownerId,
            projectId: project.id,
            keywordId: target.id,
            keywordText: target.keyword,
            status: 'success',
            wpPostId: runRes.wp_post_id || 0,
            wpPostUrl: runRes.published_url || '',
            durationSeconds,
            failReasons: null,
        });

        res.json({
            ok: true,
            status: finalStatus,
            wp_post_id: runRes.wp_post_id,
            published_url: runRes.published_url,
            duration_seconds: durationSeconds,
        });
    } catch (err: any) {
        logger.error('Admin POST /keywords/:id/run error', { error: err?.message });
        res.status(500).json({ ok: false, error: err.message });
    }
});

// ── CONNECTED SITES, CONNECTION DIAGNOSTICS & USER DETAILS ───────────

adminRouter.get('/sites', async (_req: Request, res: Response) => {
    try {
        const sites = await tenantStore.getAllSitesAdmin();
        const enriched = sites.map((s) => ({
            ...s,
            next_run_at: s.is_automation_enabled
                ? getNextRunTime(s.cron_schedule || '0 6 * * *', s.cron_timezone || 'Asia/Kolkata') || null
                : null,
        }));
        res.json({ sites: enriched });
    } catch (err: any) {
        logger.error('Admin GET /sites failed', { error: err?.message });
        res.status(500).json({ error: err.message });
    }
});

adminRouter.get('/users/:userId/details', async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId as string;
        const details = await tenantStore.getAdminUserFullDetails(userId);
        if (!details) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        const sitesWithNextRun = details.sites.map((s) => ({
            ...s,
            next_run_at: s.is_automation_enabled
                ? getNextRunTime(s.cron_schedule || '0 6 * * *', s.cron_timezone || 'Asia/Kolkata') || null
                : null,
        }));
        res.json({
            ...details,
            sites: sitesWithNextRun,
        });
    } catch (err: any) {
        logger.error('Admin GET /users/:userId/details failed', { error: err?.message });
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/projects/:projectId/test-wp', async (req: Request, res: Response) => {
    const start = Date.now();
    try {
        const projectId = req.params.projectId as string;
        const project = await tenantStore.getProjectByIdAdmin(projectId);
        if (!project) {
            res.status(404).json({ ok: false, errorCategory: 'not_found', error: 'Project / site not found' });
            return;
        }

        const effectiveUrl = normalizeSiteUrl(project.wp_base_url || '');
        const effectiveUser = String(project.wp_api_user || '').trim().replace(/^['"]|['"]$/g, '');
        const effectivePass = String(project.wp_app_password_encrypted || '').trim().replace(/^['"]|['"]$/g, '');

        if (!effectiveUrl || !effectiveUser || !effectivePass) {
            const missing: string[] = [];
            if (!effectiveUrl) missing.push('WordPress URL');
            if (!effectiveUser) missing.push('API Username');
            if (!effectivePass) missing.push('Application Password');
            res.json({
                ok: false,
                status: 0,
                latencyMs: Date.now() - start,
                errorCategory: 'missing_credentials',
                error: `Missing required credentials: ${missing.join(', ')}.`,
            });
            return;
        }

        const cleanUrl = effectiveUrl.replace(/\/+$/, '');
        const testUrl = `${cleanUrl}/wp-json/wp/v2/users/me`;
        const authHeader = 'Basic ' + Buffer.from(`${effectiveUser}:${effectivePass}`).toString('base64');

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15_000);

        let wpRes: globalThis.Response;
        try {
            wpRes = await fetch(testUrl, {
                method: 'GET',
                headers: {
                    Authorization: authHeader,
                    'User-Agent': 'WPAutoPoster-AdminCheck/1.0',
                    Accept: 'application/json',
                },
                signal: controller.signal,
            });

            // Auto-try alternate Application Password spacing if 401
            if (wpRes.status === 401) {
                let altPass = '';
                if (effectivePass.includes(' ')) {
                    altPass = effectivePass.replace(/\s+/g, '');
                } else if (/^[a-zA-Z0-9]{16,24}$/.test(effectivePass)) {
                    altPass = effectivePass.match(/.{1,4}/g)?.join(' ') || '';
                }
                if (altPass && altPass !== effectivePass) {
                    const altRes = await fetch(testUrl, {
                        method: 'GET',
                        headers: {
                            Authorization: 'Basic ' + Buffer.from(`${effectiveUser}:${altPass}`).toString('base64'),
                            'User-Agent': 'WPAutoPoster-AdminCheck/1.0',
                            Accept: 'application/json',
                        },
                        signal: controller.signal,
                    });
                    if (altRes.ok) {
                        wpRes = altRes;
                    }
                }
            }
        } finally {
            clearTimeout(timeoutId);
        }

        const latencyMs = Date.now() - start;

        if (wpRes.ok) {
            const wpUser = (await wpRes.json().catch(() => ({}))) as any;
            // Mark site verified now so stale historical 401/403 connection errors are cleared
            await tenantStore.touchProjectVerifiedAt(projectId).catch(() => {});
            res.json({
                ok: true,
                status: wpRes.status,
                latencyMs,
                message: `Connected as "${wpUser.name || effectiveUser}" (${wpUser.slug || 'verified'})`,
                wpUser: {
                    id: wpUser.id,
                    name: wpUser.name,
                    slug: wpUser.slug,
                },
            });
            return;
        }

        const rawBody = await wpRes.text().catch(() => '');
        let errorCategory = 'http_error';
        let friendlyError = `WordPress responded with HTTP ${wpRes.status}`;

        if (wpRes.status === 401) {
            errorCategory = 'auth_401';
            friendlyError = formatWpErrorMessage(rawBody || '401 Unauthorized', effectiveUser);
        } else if (wpRes.status === 403) {
            errorCategory = 'permission_403';
            friendlyError = `403 Forbidden: User "${effectiveUser}" is blocked by a firewall/WAF (Cloudflare/Wordfence) or lacks Administrator/Editor REST API permissions.`;
        } else if (wpRes.status === 404) {
            errorCategory = 'rest_disabled_404';
            friendlyError = `404 Not Found: WordPress REST API endpoint (${testUrl}) is unavailable or permalinks/REST API are disabled.`;
        } else if (wpRes.status >= 500) {
            errorCategory = 'server_5xx';
            friendlyError = `WordPress Server Error (${wpRes.status}): Target site returned an internal server error.`;
        } else if (rawBody.trim()) {
            friendlyError += `: ${rawBody.slice(0, 220)}`;
        }

        res.json({
            ok: false,
            status: wpRes.status,
            latencyMs,
            errorCategory,
            error: friendlyError,
        });
    } catch (err: any) {
        const latencyMs = Date.now() - start;
        const msg = err?.name === 'AbortError'
            ? 'Connection timed out after 15 seconds. The WordPress server may be down or blocking requests.'
            : `Network/SSL error: ${err?.message || 'Unable to reach WordPress site'}`;
        res.json({
            ok: false,
            status: 0,
            latencyMs,
            errorCategory: 'network_error',
            error: msg,
        });
    }
});

adminRouter.patch('/projects/:projectId/automation', async (req: Request, res: Response) => {
    try {
        const projectId = req.params.projectId as string;
        const { is_automation_enabled, publish_posture, daily_quota } = req.body;
        const project = await tenantStore.getProjectByIdAdmin(projectId);
        if (!project) {
            res.status(404).json({ error: 'Project not found' });
            return;
        }

        const updates: Record<string, any> = {};
        if (is_automation_enabled !== undefined) updates.is_automation_enabled = Boolean(is_automation_enabled);
        if (publish_posture !== undefined) updates.publish_posture = publish_posture;
        if (daily_quota !== undefined) updates.daily_quota = Math.max(1, Number(daily_quota) || 1);

        if (projectId.startsWith('legacy-')) {
            await tenantStore.updateUserSettings(project.user_id, updates);
        } else {
            await tenantStore.updateProject(project.user_id, projectId, updates);
        }

        logger.info('Admin updated site automation config', {
            adminId: (req as any).user?.id,
            projectId,
            targetUserId: project.user_id,
            updates,
        });

        res.json({ ok: true });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// ── SUBSCRIPTIONS & ALL TRANSACTIONS LEDGER ──────────────────────────

adminRouter.get('/payments', async (req: Request, res: Response) => {
    try {
        const status = typeof req.query.status === 'string' ? req.query.status : undefined;
        const gateway = typeof req.query.gateway === 'string' ? req.query.gateway : undefined;
        const search = typeof req.query.search === 'string' ? req.query.search : undefined;
        const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 500;

        const data = await tenantStore.getAllPaymentsAdmin({ status, gateway, search, limit });
        const enrichedPayments = data.payments.map((p) => ({
            ...p,
            explorer_url:
                p.gateway === 'usdt_crypto' && p.crypto_tx_hash
                    ? cryptoService.getExplorerUrl(p.crypto_network || 'TRC20', p.crypto_tx_hash)
                    : null,
        }));

        res.json({
            payments: enrichedPayments,
            stats: data.stats,
            subscribers: data.subscribers,
            users: data.users,
        });
    } catch (err: any) {
        logger.error('Admin GET /payments failed', { error: err?.message });
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/payments/:paymentId/approve', async (req: Request, res: Response) => {
    try {
        const admin = (req as any).user;
        const paymentId = req.params.paymentId as string;
        const { notes } = req.body || {};

        await tenantStore.approveCryptoPayment(
            paymentId,
            admin.id,
            notes || 'Verified & approved by administrator'
        );
        res.json({ ok: true, message: 'Payment approved and subscription activated!' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/payments/:paymentId/reject', async (req: Request, res: Response) => {
    try {
        const admin = (req as any).user;
        const paymentId = req.params.paymentId as string;
        const { notes } = req.body || {};

        await tenantStore.rejectCryptoPayment(
            paymentId,
            admin.id,
            notes || 'Rejected by administrator'
        );
        res.json({ ok: true, message: 'Payment rejected' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/payments/manual', async (req: Request, res: Response) => {
    try {
        const admin = (req as any).user;
        const { userId, tier, amount, currency, gateway, reference, cryptoNetwork, notes, bonusQuota } = req.body;

        if (!userId || !tier) {
            res.status(400).json({ error: 'userId and tier are required' });
            return;
        }

        const profile = await tenantStore.getProfile(userId);
        if (!profile) {
            res.status(404).json({ error: 'Target user not found' });
            return;
        }

        const record = await tenantStore.recordManualPaymentAdmin({
            userId,
            tier,
            amount: Number(amount) || 0,
            currency: currency || 'INR',
            gateway: gateway || 'manual_admin',
            reference,
            cryptoNetwork,
            notes,
            adminUserId: admin.id,
            bonusQuota: Number(bonusQuota) || 0,
        });

        logger.info('Admin recorded manual subscription payment', {
            adminId: admin.id,
            targetUserId: userId,
            tier,
            amount,
            currency,
        });

        res.json({
            ok: true,
            payment: record,
            message: `Payment recorded and ${profile.email} activated on ${tier} plan!`,
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.delete('/payments/:paymentId', async (req: Request, res: Response) => {
    try {
        const paymentId = req.params.paymentId as string;
        await tenantStore.deletePaymentAdmin(paymentId);
        logger.info('Admin deleted payment record', { adminId: (req as any).user?.id, paymentId });
        res.json({ ok: true });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// ── ADMIN SUPPORT DESK (TICKETS & SOLUTIONS) ─────────────────────────

adminRouter.get('/support/tickets', async (req: Request, res: Response) => {
    try {
        const status = typeof req.query.status === 'string' ? req.query.status : undefined;
        const category = typeof req.query.category === 'string' ? req.query.category : undefined;
        const search = typeof req.query.search === 'string' ? req.query.search : undefined;
        const result = await tenantStore.getAllSupportTicketsAdmin({ status, category, search });
        res.json(result);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.get('/support/tickets/:ticketId', async (req: Request, res: Response) => {
    try {
        const ticketId = req.params.ticketId as string;
        const detail = await tenantStore.getSupportTicketDetail(ticketId, { markReadFor: 'admin' });
        if (!detail) {
            res.status(404).json({ error: 'Support ticket not found' });
            return;
        }
        res.json(detail);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

adminRouter.post('/support/tickets/:ticketId/reply', async (req: Request, res: Response) => {
    try {
        const admin = (req as any).user;
        const ticketId = req.params.ticketId as string;
        const body = req.body?.body ?? req.body?.message;
        const status = typeof req.body?.status === 'string' ? req.body.status : 'answered';

        if (!body || !String(body).trim()) {
            res.status(400).json({ error: 'Reply message cannot be empty' });
            return;
        }

        const profile = await tenantStore.getProfile(admin.id).catch(() => null);
        const result = await tenantStore.addSupportMessage({
            ticketId,
            senderId: admin.id,
            senderRole: 'admin',
            senderName: profile?.full_name ? `${profile.full_name} (Support)` : 'WPAutoPoster Support',
            body: String(body),
            nextStatus: status,
        });

        logger.info('Admin replied to support ticket', {
            adminId: admin.id,
            ticketId,
            nextStatus: result.ticket.status,
        });

        res.json({ ok: true, ...result });
    } catch (err: any) {
        res.status(400).json({ error: err.message });
    }
});

adminRouter.patch('/support/tickets/:ticketId', async (req: Request, res: Response) => {
    try {
        const ticketId = req.params.ticketId as string;
        const { status, priority } = req.body || {};
        const ticket = await tenantStore.updateSupportTicket(ticketId, { status, priority });
        res.json({ ok: true, ticket });
    } catch (err: any) {
        res.status(400).json({ error: err.message });
    }
});

adminRouter.delete('/support/tickets/:ticketId', async (req: Request, res: Response) => {
    try {
        const ticketId = req.params.ticketId as string;
        await tenantStore.deleteSupportTicketAdmin(ticketId);
        logger.info('Admin deleted support ticket', { adminId: (req as any).user?.id, ticketId });
        res.json({ ok: true });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});
