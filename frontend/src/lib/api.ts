export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  whatsapp_number?: string;
  role: 'user' | 'admin';
  subscription_tier: 'free' | 'starter' | 'pro' | 'agency' | 'custom';
  subscription_status: 'active' | 'expired' | 'pending_approval' | 'canceled';
  monthly_quota: number;
  used_this_month: number;
  quota_resets_at: string;
  is_suspended: boolean;
  created_at: string;
}

export interface AdminUserSiteSummary {
  id: string;
  name: string;
  wp_base_url: string;
  wp_api_user: string;
  is_wp_configured: boolean;
  is_automation_enabled: boolean;
  daily_quota: number;
  is_default: boolean;
}

export interface AdminUserRecord extends UserProfile {
  wp_base_url?: string;
  is_automation_enabled?: boolean;
  daily_quota?: number;
  ai_provider?: string;
  total_keywords?: number;
  published_keywords?: number;
  planned_keywords?: number;
  failed_keywords?: number;
  projects_count?: number;
  connected_sites_count?: number;
  failed_runs_count?: number;
  latest_error?: string | null;
  latest_error_at?: string | null;
  sites?: AdminUserSiteSummary[];
}

export interface AdminKeywordRecord extends KeywordRecord {
  project_id?: string | null;
  user_email: string;
  user_full_name: string;
  user_tier: string;
  user_suspended: boolean;
  project_name: string;
  wp_base_url: string;
  is_automation_enabled: boolean;
  daily_quota: number;
  cron_schedule: string;
  cron_timezone: string;
  publish_posture: string;
  executed_at?: string | null;
  next_run_at?: string | null;
}

export interface AdminSiteErrorEntry {
  source: 'pipeline_run' | 'keyword';
  keyword: string;
  message: string;
  timestamp: string;
  keyword_id?: string | null;
}

export interface AdminSiteRecord {
  id: string;
  user_id: string;
  user_email: string;
  user_full_name: string;
  user_tier: string;
  user_status: string;
  user_suspended: boolean;
  name: string;
  wp_base_url: string;
  wp_api_user: string;
  has_wp_url: boolean;
  has_wp_user: boolean;
  has_wp_password: boolean;
  is_wp_configured: boolean;
  ai_provider: string;
  has_custom_ai_key: boolean;
  publish_posture: string;
  daily_quota: number;
  cron_schedule: string;
  cron_timezone: string;
  is_automation_enabled: boolean;
  is_default: boolean;
  last_run_at: string | null;
  next_run_at?: string | null;
  created_at: string;
  updated_at: string;
  total_keywords: number;
  planned_keywords: number;
  published_keywords: number;
  drafted_keywords: number;
  failed_keywords: number;
  in_progress_keywords: number;
  failed_runs_count: number;
  total_runs_count: number;
  latest_run_status: string | null;
  latest_run_at: string | null;
  latest_success_at?: string | null;
  latest_error: string | null;
  latest_error_at: string | null;
  latest_error_keyword: string | null;
  has_active_error?: boolean;
  recent_errors: AdminSiteErrorEntry[];
  resolved_errors?: AdminSiteErrorEntry[];
}

export interface AdminSiteTestResult {
  ok: boolean;
  status?: number;
  latencyMs?: number;
  message?: string;
  wpUser?: { id?: number; name?: string; slug?: string };
  errorCategory?: string;
  error?: string;
  testedAt?: string;
}

export interface AdminUserFullDetails {
  profile: UserProfile;
  sites: AdminSiteRecord[];
  recentRuns: PipelineRunRecord[];
  recentKeywords: KeywordRecord[];
  payments: PaymentRecord[];
}

export interface UserSettings {
  id?: string;
  user_id?: string;
  wp_base_url: string;
  wp_api_user: string;
  wp_app_password_encrypted?: string;
  ai_provider: 'gemini' | 'openai';
  ai_api_key_encrypted?: string;
  publish_posture: 'always_draft' | 'auto_publish';
  daily_quota: number;
  cron_schedule: string;
  cron_timezone: string;
  is_automation_enabled: boolean;
  last_run_at: string | null;
  next_run_at?: string | null;
  schedule_info?: {
    cron: string;
    hours: number[];
    intervalHours: number;
    description: string;
    slotsFormatted: string[];
  };
}

export interface KeywordRecord {
  id: string;
  user_id: string;
  row_order: number;
  keyword: string;
  content_type: 'BlogPost' | 'Glossary' | 'CategoryPage' | 'LandingSection' | string;
  blogpost_subtype?: 'Guide' | 'HowTo' | 'Explainer' | 'Comparison' | 'Roundup' | 'Review' | 'BuyingGuide' | string | null;
  review_subtype?: string | null;
  cluster: string;
  funnel_stage?: 'TOFU' | 'MOFU' | 'BOFU' | string | null;
  local_modifier?: string | null;
  class_hint: 'A' | 'B' | 'C' | string;
  priority: number;
  status: 'planned' | 'in_progress' | 'published' | 'drafted' | 'failed' | 'paused';
  notes?: string | null;
  phase?: number | null;
  planned_month?: number | null;
  planned_week?: string | null;
  canonical_category?: string | null;
  suggested_tags?: string | null;
  cannibalization_group?: string | null;
  local_data_required?: 'YES' | 'NO' | string | null;
  pass_risk?: 'HIGH' | 'MED' | 'LOW' | string | null;
  wp_post_id?: number | null;
  published_url?: string | null;
  last_error?: string | null;
  created_at: string;
  updated_at?: string;
  executed_at?: string | null;
}

export interface UserPromptRecord {
  id: string;
  user_id: string;
  stage_key: string;
  system_prompt: string;
  user_prompt: string;
  is_customized: boolean;
  default_system_prompt?: string;
  updated_at: string;
}

export interface SiteBrandingInfo {
  siteUrl: string;
  domain: string;
  siteName: string;
  watermarkText: string;
}

export interface PaymentRecord {
  id: string;
  user_id: string;
  user_email?: string;
  gateway: 'payu' | 'usdt_crypto' | 'manual_admin';
  tier_requested: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'rejected';
  payu_txnid?: string;
  payu_mihpayid?: string;
  crypto_network?: string;
  crypto_tx_hash?: string;
  crypto_wallet_sent_from?: string;
  admin_verification_notes?: string;
  verified_at?: string;
  created_at: string;
}

export interface AdminPaymentRecord extends PaymentRecord {
  user_email: string;
  user_full_name: string;
  user_current_tier: string;
  user_subscription_status: string;
  explorer_url?: string | null;
}

export interface AdminPaymentsStats {
  totalTransactions: number;
  pendingCount: number;
  pendingCryptoCount: number;
  completedCount: number;
  rejectedOrFailedCount: number;
  totalRevenueINR: number;
  totalRevenueUSDT: number;
  activeSubscribersCount: number;
  expiredSubscribersCount: number;
}

export interface PipelineRunRecord {
  id: string;
  user_id: string;
  keyword_id: string | null;
  keyword_text: string;
  status: 'success' | 'published' | 'drafted' | 'failed' | 'cost_blocked';
  wp_post_id: number | null;
  wp_post_url: string | null;
  duration_seconds: number;
  fail_reasons: string | null;
  created_at: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  priceINR: number;
  priceUSDT: number;
  monthlyQuota: number;
  maxProjects?: number;
  features: string[];
  popular?: boolean;
}

export interface ProjectRecord {
  id: string;
  user_id: string;
  name: string;
  wp_base_url: string;
  wp_api_user: string;
  wp_app_password_encrypted?: string;
  ai_provider: 'gemini' | 'openai';
  ai_api_key_encrypted?: string;
  publish_posture: 'always_draft' | 'auto_publish';
  daily_quota: number;
  cron_schedule: string;
  cron_timezone: string;
  is_automation_enabled: boolean;
  last_run_at: string | null;
  is_default: boolean;
  keywords_count?: number;
  published_count?: number;
  created_at: string;
  updated_at: string;
}

export function getActiveProjectId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('wcap_active_project_id');
}

export function setActiveProjectId(projectId: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('wcap_active_project_id', projectId);
}

export type SupportTicketCategory = 'wordpress' | 'publishing' | 'billing' | 'account' | 'feature' | 'general';
export type SupportTicketPriority = 'low' | 'normal' | 'high' | 'urgent';
export type SupportTicketStatus = 'open' | 'in_progress' | 'answered' | 'resolved' | 'closed';

export interface SupportTicketRecord {
  id: string;
  user_id: string;
  project_id?: string | null;
  project_name?: string | null;
  wp_base_url?: string | null;
  subject: string;
  category: SupportTicketCategory | string;
  priority: SupportTicketPriority | string;
  status: SupportTicketStatus | string;
  unread_by_admin: boolean;
  unread_by_user: boolean;
  messages_count?: number;
  last_message_preview?: string;
  last_sender_role?: 'user' | 'admin' | null;
  last_message_at: string;
  created_at: string;
  updated_at: string;
}

export interface AdminSupportTicketRecord extends SupportTicketRecord {
  user_email: string;
  user_full_name: string;
  user_tier: string;
  user_whatsapp?: string;
}

export interface SupportMessageRecord {
  id: string;
  ticket_id: string;
  sender_id: string;
  sender_role: 'user' | 'admin';
  sender_name: string;
  body: string;
  created_at: string;
}

export interface AdminSupportStats {
  total: number;
  open: number;
  inProgress: number;
  answered: number;
  resolved: number;
  unreadByAdmin: number;
}

// ── API CLIENT WRAPPER ──────────────────────────────────────────────

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('wcap_token');
}

export function setAuthToken(token: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('wcap_token', token);
}

export function clearAuthToken() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('wcap_token');
}

export function getApiBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    // When running in local dev on port 3000, call backend directly on 3100 to avoid proxy socket hang up
    if (host === 'localhost' || host === '127.0.0.1' || window.location.port === '3000') {
      return `http://${host}:3100`;
    }
  }
  return '';
}

export async function apiFetch<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const isAuthEndpoint = endpoint.includes('/api/auth/login') || endpoint.includes('/api/auth/register');
  const activeProjectId = getActiveProjectId();
  if (activeProjectId && !isAuthEndpoint && !headers.has('x-project-id')) {
    headers.set('x-project-id', activeProjectId);
  }

  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
    options.body = JSON.stringify(options.body);
  }

  const baseUrl = getApiBaseUrl();
  const targetUrl = endpoint.startsWith('http') ? endpoint : `${baseUrl}${endpoint}`;
  const res = await fetch(targetUrl, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401) {
    // Only clear token and reload if this is genuinely a SaaS user session expiration
    const isUserAuthFailure =
      targetUrl.includes('/api/auth/me') ||
      data.code === 'SESSION_EXPIRED';

    if (isUserAuthFailure) {
      clearAuthToken();
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.reload();
      }
      throw new Error('Session expired. Please log in again.');
    }

    throw new Error(data.error || data.message || 'Unauthorized');
  }

  if (!res.ok) {
    throw new Error(data.error || data.message || 'Request failed');
  }

  return data as T;
}

