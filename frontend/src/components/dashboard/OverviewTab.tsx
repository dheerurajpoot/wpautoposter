"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { useProject } from "@/context/project-context";
import { apiFetch, PipelineRunRecord } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Play,
  CheckCircle,
  CheckCircle2,
  Zap,
  Layers,
  Globe,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  Cpu,
  Sparkles,
  ShieldCheck,
  Search,
  BookOpen,
  Calendar,
  FileText,
  PlusCircle,
  Sliders,
  Settings2,
  Check,
  Send,
  Eye,
  SlidersHorizontal,
} from "lucide-react";

interface OverviewStats {
  projectId?: string;
  projectName?: string;
  totalKeywords: number;
  publishedCount: number;
  draftedCount: number;
  failedCount: number;
  inProgressCount: number;
  queueCount: number;
  monthlyQuota: number;
  usedQuota: number;
  remainingQuota: number;
  quotaResetsAt?: string;
  tierName: string;
  successRate: number;
  avgDurationSeconds: number;
  clusterBreakdown?: Array<{ name: string; count: number }>;
  funnelBreakdown?: { TOFU: number; MOFU: number; BOFU: number; OTHER: number };
  upcomingPlanned?: Array<{
    id: string;
    keyword: string;
    cluster: string;
    funnel_stage: string;
    priority: number;
    canonical_category?: string;
  }>;
  recentRuns?: PipelineRunRecord[];
  wpStatus: {
    isConnected: boolean;
    url: string;
    user?: string;
  };
  automationStatus: {
    enabled: boolean;
    dailyLimit: number;
    schedule: string;
    timezone: string;
    nextRunTime?: string;
    lastRunAt?: string | null;
    publishPosture?: string;
    aiProvider?: string;
  };
}

export function OverviewTab() {
  const { showToast } = useToast();
  const { refreshUser } = useAuth();
  const { activeProject } = useProject();
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [runs, setRuns] = useState<PipelineRunRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [runFilter, setRunFilter] = useState<"all" | "published" | "drafted" | "failed">("all");

  const loadData = async () => {
    setLoading(true);
    try {
      const [overviewData, runsData] = await Promise.all([
        apiFetch<{ stats: OverviewStats }>("/api/dashboard/overview"),
        apiFetch<{ runs: PipelineRunRecord[] }>("/api/dashboard/runs?limit=15"),
      ]);
      setStats(overviewData.stats);
      setRuns(runsData.runs || []);
    } catch (err: any) {
      showToast(err.message || "Failed to load dashboard overview", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeProject?.id]);

  const handleRunNow = async () => {
    setRunning(true);
    showToast("Triggering article generation pipeline...", "info");
    try {
      const res = await apiFetch("/api/dashboard/run-now", { method: "POST" });
      if (res.ok) {
        showToast("Article published successfully to WordPress!", "success");
        await loadData();
        refreshUser().catch(() => {});
        return;
      } else {
        showToast(res.message || "Pipeline execution completed with warning", "error");
      }
    } catch (err: any) {
      showToast("Publishing in progress. Monitoring pipeline status...", "info");
      let attempts = 0;
      let completed = false;
      while (attempts < 30) {
        await new Promise((r) => setTimeout(r, 3000));
        attempts++;
        try {
          const overviewRes = await apiFetch<{ stats: OverviewStats }>("/api/dashboard/overview");
          const latestRun = overviewRes.stats?.recentRuns?.[0];
          if (latestRun && Date.now() - new Date(latestRun.created_at).getTime() < 180000) {
            if (latestRun.status === "success" || latestRun.status === "published") {
              showToast("Article published successfully to WordPress!", "success");
              await loadData();
              refreshUser().catch(() => {});
              completed = true;
              break;
            } else if (latestRun.status === "failed") {
              showToast(latestRun.fail_reasons || "Pipeline execution failed", "error");
              await loadData();
              completed = true;
              break;
            }
          }
        } catch {}
      }
      if (!completed) {
        showToast(err.message || "Pipeline failed to execute", "error");
        await loadData();
        refreshUser().catch(() => {});
      }
    } finally {
      setRunning(false);
    }
  };

  // Quota calculation
  const monthlyQuota = stats?.monthlyQuota ?? (stats?.tierName === "free" ? 3 : 30);
  const usedQuota = stats?.usedQuota || 0;
  const quotaPercent = Math.min(100, Math.round((usedQuota / Math.max(1, monthlyQuota)) * 100));

  // Filtered runs for audit log table
  const filteredRuns = useMemo(() => {
    if (runFilter === "all") return runs;
    if (runFilter === "published") return runs.filter((r) => r.status === "published" || r.status === "success");
    if (runFilter === "drafted") return runs.filter((r) => r.status === "drafted");
    if (runFilter === "failed") return runs.filter((r) => r.status === "failed");
    return runs;
  }, [runs, runFilter]);

  const cleanSiteDomain = (url?: string) => {
    if (!url) return "Not connected";
    try {
      const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
      return parsed.hostname.replace(/^www\./, "");
    } catch {
      return url.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    }
  };

  return (
    <div className="space-y-6 w-full pb-12">
      {/* ── TOP HERO COMMAND BANNER ─────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 shadow-xl text-white p-6 sm:p-8">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-10 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            {/* Project & Engine Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-600 text-white shadow-xs">
                <Globe className="w-3.5 h-3.5 mr-1.5" />
                Project: {activeProject?.name || stats?.projectName || "Default Project"}
              </span>

              {stats?.wpStatus?.isConnected ? (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
                  WordPress: {cleanSiteDomain(stats.wpStatus.url)}
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <AlertCircle className="w-3.5 h-3.5 mr-1 text-amber-400" />
                  WordPress Setup Required
                </span>
              )}

              {stats?.automationStatus?.enabled ? (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <Zap className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                  Autopilot: {stats.automationStatus.dailyLimit} Posts/Day
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
                  <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  Autopilot: Paused
                </span>
              )}

              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800/80 text-slate-300 border border-slate-700">
                <Sparkles className="w-3.5 h-3.5 mr-1 text-indigo-400" />
                Google Gemini 2.5 Active
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Automated Publishing Command Center
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl">
              Your autonomous SEO pipeline handles keyword execution, in-depth web research, editorial drafting,
              and live WordPress publishing on schedule.
            </p>

            {/* Next scheduled run preview */}
            {stats?.automationStatus?.enabled && stats?.automationStatus?.nextRunTime && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-indigo-200 font-medium pt-1">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>Next scheduled release:</span>
                </div>
                <span className="bg-indigo-900/80 px-2.5 py-0.5 rounded-md border border-indigo-700 text-white font-mono font-semibold">
                  {new Date(stats.automationStatus.nextRunTime).toLocaleString([], {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
                <span className="text-slate-400">({stats.automationStatus.timezone})</span>
              </div>
            )}
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap lg:flex-col sm:flex-row gap-2.5 shrink-0">
            <Button
              onClick={handleRunNow}
              disabled={running || !stats?.wpStatus?.isConnected}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/30 px-5 py-2.5 rounded-xl flex items-center justify-center space-x-2 transition"
            >
              {running ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Generating &amp; Publishing...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current text-white" />
                  <span>Generate &amp; Post Next</span>
                </>
              )}
            </Button>

            <Link href="/keywords">
              <Button
                variant="outline"
                className="w-full bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-200 font-medium px-4 py-2.5 rounded-xl flex items-center justify-center space-x-2 text-xs"
              >
                <PlusCircle className="w-4 h-4 text-indigo-400" />
                <span>Add / Manage Keywords</span>
              </Button>
            </Link>

            <Link href="/settings">
              <Button
                variant="outline"
                className="w-full bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-200 font-medium px-4 py-2.5 rounded-xl flex items-center justify-center space-x-2 text-xs"
              >
                <Sliders className="w-4 h-4 text-slate-400" />
                <span>Autopilot Settings</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ── HIGH-DENSITY KPI CARDS ─────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Card 1: Published Articles */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Live Articles</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{stats?.publishedCount ?? 0}</div>
          <div className="flex items-center space-x-1.5 text-xs text-emerald-600 font-medium mt-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Active on WordPress</span>
          </div>
        </div>

        {/* Card 2: Drafts in Review */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Drafts in WP</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{stats?.draftedCount ?? 0}</div>
          <div className="text-xs text-amber-700 font-medium mt-1">Ready for manual review</div>
        </div>

        {/* Card 3: Planned Queue Backlog */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Queue Backlog</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{stats?.queueCount ?? 0}</div>
          <div className="text-xs text-slate-500 font-medium mt-1">Awaiting publication</div>
        </div>

        {/* Card 4: Monthly Quota */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Monthly Quota</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {stats?.remainingQuota ?? 0}
            <span className="text-xs font-normal text-slate-400 ml-1">
              / {stats?.monthlyQuota ?? (stats?.tierName === "free" ? 3 : 30)}
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                quotaPercent > 90 ? "bg-red-500" : quotaPercent > 70 ? "bg-amber-500" : "bg-indigo-600"
              }`}
              style={{ width: `${quotaPercent}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 mt-1 capitalize font-medium">
            {stats?.tierName || "free"} plan ({usedQuota} used)
          </div>
        </div>

        {/* Card 5: Pipeline Reliability */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Success Rate</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{stats?.successRate ?? 100}%</div>
          <div className="text-xs text-emerald-600 font-medium mt-1">Editorial QA verified</div>
        </div>

        {/* Card 6: WordPress Target Site */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Target Site</span>
            <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
              <Globe className="w-4 h-4" />
            </div>
          </div>
          <div className="text-sm font-bold text-slate-900 truncate" title={stats?.wpStatus?.url}>
            {cleanSiteDomain(stats?.wpStatus?.url)}
          </div>
          <div className="mt-1">
            {stats?.wpStatus?.isConnected ? (
              <span className="inline-flex items-center text-[11px] font-semibold text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1" />
                Live &amp; Verified
              </span>
            ) : (
              <Link href="/settings" className="inline-flex items-center text-[11px] font-semibold text-amber-600 hover:underline">
                <AlertCircle className="w-3 h-3 mr-1" />
                Connect in Settings
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* ── TWO-COLUMN CORE WORKSPACE: HEALTH & QUEUE ─────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Autopilot Engine & System Health (Replaced Search Funnel) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Autopilot Engine &amp; Publishing Status
                </h2>
                <p className="text-xs text-slate-500">Live operational status for this project</p>
              </div>
            </div>

            <Link
              href="/settings"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
            >
              <span>Configure</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Engine Parameters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Automation State */}
            <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Autopilot State
              </div>
              <div className="flex items-center space-x-2">
                {stats?.automationStatus?.enabled ? (
                  <span className="inline-flex items-center text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                    Active &amp; Scheduled
                  </span>
                ) : (
                  <span className="inline-flex items-center text-xs font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                    Paused
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-400 block pt-0.5">
                {stats?.automationStatus?.enabled
                  ? `${stats.automationStatus.dailyLimit} articles distributed / day`
                  : "Turn ON in Settings tab"}
              </span>
            </div>

            {/* Publishing Mode */}
            <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Publishing Mode
              </div>
              <div className="flex items-center space-x-2">
                {stats?.automationStatus?.publishPosture === "auto_publish" ? (
                  <span className="inline-flex items-center text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    <Send className="w-3 h-3 mr-1 text-emerald-600" />
                    Auto-Publish Live
                  </span>
                ) : (
                  <span className="inline-flex items-center text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                    <FileText className="w-3 h-3 mr-1 text-indigo-600" />
                    Create Drafts Only
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-400 block pt-0.5">
                {stats?.automationStatus?.publishPosture === "auto_publish"
                  ? "Articles go live immediately on schedule"
                  : "Manual review required in WP"}
              </span>
            </div>

            {/* Timezone & Next Run */}
            <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Active Timezone
              </div>
              <div className="text-xs font-bold text-slate-900 truncate">
                {stats?.automationStatus?.timezone || "Asia/Kolkata"}
              </div>
              <span className="text-[11px] text-slate-400 block pt-0.5">
                {stats?.automationStatus?.nextRunTime
                  ? `Next run: ${new Date(stats.automationStatus.nextRunTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                  : "No scheduled runs queued"}
              </span>
            </div>

            {/* Connected WordPress Site */}
            <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Target Website
              </div>
              <div className="text-xs font-bold text-slate-900 truncate">
                {cleanSiteDomain(stats?.wpStatus?.url)}
              </div>
              <div className="pt-0.5">
                {stats?.wpStatus?.url ? (
                  <a
                    href={stats.wpStatus.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                  >
                    <span>Visit Site</span>
                    <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                ) : (
                  <span className="text-[11px] text-slate-400">Configure in Settings</span>
                )}
              </div>
            </div>
          </div>

          {/* Quality Architecture Guarantees */}
          <div className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-100 text-xs space-y-2">
            <span className="text-[11px] font-bold text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span>Editorial Production Standards</span>
            </span>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
              <div className="flex items-center space-x-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>3,500+ Words Long-Form Depth</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Semantic HTML Tables &amp; FAQ Schema</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Live Web Grounding &amp; Fact-Checking</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Zero Robotic Phrases &amp; Natural Voice</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Upcoming In Publishing Queue */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Next in Publishing Queue</h2>
                <p className="text-xs text-slate-500">Upcoming planned articles awaiting execution</p>
              </div>
            </div>

            <Link
              href="/keywords"
              className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center space-x-1"
            >
              <span>Manage Queue ({stats?.queueCount ?? 0})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {stats?.upcomingPlanned && stats.upcomingPlanned.length > 0 ? (
              stats.upcomingPlanned.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition flex items-center justify-between gap-3"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0 border border-indigo-200/60">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{item.keyword}</div>
                      <div className="text-[11px] text-slate-400 truncate flex items-center space-x-2 mt-0.5">
                        <span className="text-slate-600 font-medium">Cluster: {item.cluster || "General"}</span>
                        <span>•</span>
                        <span className="capitalize">{item.canonical_category || "General"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center space-x-2">
                    <Badge variant="secondary" className="text-[10px] font-semibold bg-slate-200/80 text-slate-700">
                      Priority {item.priority || 1}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <Layers className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-700">No planned keywords in queue</p>
                  <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                    Add keywords or import a CSV so your autonomous engine can publish articles daily on schedule.
                  </p>
                </div>
                <Link href="/keywords">
                  <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold">
                    <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                    Add Keywords Now
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── VISUAL MULTI-STAGE PIPELINE TRACKER ─────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Multi-Stage Autonomous Article Pipeline</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Each keyword is processed through 6 rigorous production gates to guarantee top-tier human editorial quality.
            </p>
          </div>
          <span className="inline-flex items-center text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full self-start sm:self-auto">
            <CheckCircle className="w-3.5 h-3.5 mr-1 text-emerald-600" />
            All 6 Production Gates Operational
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-3.5 rounded-xl border border-indigo-100 bg-indigo-50/50 flex flex-col justify-between">
            <div>
              <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Stage 1</div>
              <div className="text-xs font-bold text-slate-900 mt-1">SERP &amp; Intent</div>
              <p className="text-[11px] text-slate-500 mt-1">Search intent, primary query mapping &amp; scope</p>
            </div>
            <div className="mt-3 flex items-center text-[10px] font-semibold text-emerald-600">
              <CheckCircle className="w-3 h-3 mr-1" /> Active
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-blue-100 bg-blue-50/50 flex flex-col justify-between">
            <div>
              <div className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Stage 2</div>
              <div className="text-xs font-bold text-slate-900 mt-1">Deep Research</div>
              <p className="text-[11px] text-slate-500 mt-1">Live web grounding, statistics &amp; fresh facts</p>
            </div>
            <div className="mt-3 flex items-center text-[10px] font-semibold text-emerald-600">
              <CheckCircle className="w-3 h-3 mr-1" /> Active
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-purple-100 bg-purple-50/50 flex flex-col justify-between">
            <div>
              <div className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">Stage 3</div>
              <div className="text-xs font-bold text-slate-900 mt-1">3,500+ Word Writer</div>
              <p className="text-[11px] text-slate-500 mt-1">Long-form editorial drafting with zero robotic fluff</p>
            </div>
            <div className="mt-3 flex items-center text-[10px] font-semibold text-emerald-600">
              <CheckCircle className="w-3 h-3 mr-1" /> Active
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-teal-100 bg-teal-50/50 flex flex-col justify-between">
            <div>
              <div className="text-[10px] font-bold text-teal-600 uppercase tracking-wider">Stage 3.5</div>
              <div className="text-xs font-bold text-slate-900 mt-1">Semantic HTML</div>
              <p className="text-[11px] text-slate-500 mt-1">Tables, callout boxes, FAQ accordions &amp; schemas</p>
            </div>
            <div className="mt-3 flex items-center text-[10px] font-semibold text-emerald-600">
              <CheckCircle className="w-3 h-3 mr-1" /> Active
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-amber-100 bg-amber-50/50 flex flex-col justify-between">
            <div>
              <div className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Stage 4 &amp; 5</div>
              <div className="text-xs font-bold text-slate-900 mt-1">Fact Check &amp; QA</div>
              <p className="text-[11px] text-slate-500 mt-1">Hallucination audit, tone of voice &amp; readability</p>
            </div>
            <div className="mt-3 flex items-center text-[10px] font-semibold text-emerald-600">
              <CheckCircle className="w-3 h-3 mr-1" /> Active
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-emerald-100 bg-emerald-50/50 flex flex-col justify-between">
            <div>
              <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Stage 6</div>
              <div className="text-xs font-bold text-slate-900 mt-1">WordPress Post</div>
              <p className="text-[11px] text-slate-500 mt-1">Category &amp; tag resolution, slug &amp; live push</p>
            </div>
            <div className="mt-3 flex items-center text-[10px] font-semibold text-emerald-600">
              <CheckCircle className="w-3 h-3 mr-1" /> Active
            </div>
          </div>
        </div>
      </div>

      {/* ── RECENT EXECUTION LOGS TABLE ─────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900 text-base flex items-center space-x-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <span>Recent Article Publishing Activity</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Live execution audit trail of generated articles</p>
          </div>

          {/* Filter Pills & Refresh */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs">
              <button
                type="button"
                onClick={() => setRunFilter("all")}
                className={`px-2.5 py-1 rounded-md font-semibold transition ${
                  runFilter === "all" ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                All ({runs.length})
              </button>
              <button
                type="button"
                onClick={() => setRunFilter("published")}
                className={`px-2.5 py-1 rounded-md font-semibold transition ${
                  runFilter === "published" ? "bg-white text-emerald-700 shadow-2xs" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Published
              </button>
              <button
                type="button"
                onClick={() => setRunFilter("drafted")}
                className={`px-2.5 py-1 rounded-md font-semibold transition ${
                  runFilter === "drafted" ? "bg-white text-amber-700 shadow-2xs" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Drafts
              </button>
              <button
                type="button"
                onClick={() => setRunFilter("failed")}
                className={`px-2.5 py-1 rounded-md font-semibold transition ${
                  runFilter === "failed" ? "bg-white text-rose-700 shadow-2xs" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Failed
              </button>
            </div>

            <button
              onClick={loadData}
              disabled={loading}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 hover:bg-indigo-50 transition"
              title="Refresh activity logs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/60">
              <TableHead className="font-semibold text-slate-700 text-xs">Keyword</TableHead>
              <TableHead className="font-semibold text-slate-700 text-xs">Status</TableHead>
              <TableHead className="font-semibold text-slate-700 text-xs">WordPress Article</TableHead>
              <TableHead className="font-semibold text-slate-700 text-xs">Duration</TableHead>
              <TableHead className="font-semibold text-slate-700 text-xs">Completed At</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-slate-400">
                  <div className="flex items-center justify-center space-x-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-indigo-600" />
                    <span>Loading real-time execution logs...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredRuns.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-slate-400 text-xs">
                  {runFilter === "all"
                    ? "No execution runs recorded yet. Click \"Generate & Post Next\" to begin!"
                    : `No ${runFilter} runs found in activity history.`}
                </TableCell>
              </TableRow>
            ) : (
              filteredRuns.map((run) => (
                <TableRow key={run.id} className="hover:bg-slate-50/80 transition text-xs">
                  <TableCell className="font-semibold text-slate-900 max-w-xs truncate">
                    {run.keyword_text}
                  </TableCell>
                  <TableCell>
                    {run.status === "drafted" ? (
                      <Badge variant="info" className="font-semibold text-[11px] bg-amber-50 text-amber-800 border-amber-200">
                        WP Draft
                      </Badge>
                    ) : run.status === "published" || run.status === "success" ? (
                      <Badge variant="success" className="font-semibold text-[11px]">
                        Published Live
                      </Badge>
                    ) : run.status === "cost_blocked" ? (
                      <Badge variant="warning" className="font-semibold text-[11px]">
                        Quota Exceeded
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="font-semibold text-[11px]" title={run.fail_reasons || ""}>
                        Failed
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {run.wp_post_url ? (
                      <a
                        href={run.wp_post_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center space-x-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                      >
                        <span>
                          {run.status === "drafted" ? "View WP Draft" : "View Live Article"}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-slate-600 text-xs font-mono">
                    {run.duration_seconds ? `${run.duration_seconds}s` : "—"}
                  </TableCell>
                  <TableCell className="text-slate-400 text-xs whitespace-nowrap">
                    {new Date(run.created_at).toLocaleString([], {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
