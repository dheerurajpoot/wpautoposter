"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { useProject } from "@/context/project-context";
import { apiFetch, PipelineRunRecord } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Play,
  CheckCircle2,
  Zap,
  Layers,
  Globe,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Clock,
  ArrowRight,
  Cpu,
  Sparkles,
  ShieldCheck,
  FileText,
  PlusCircle,
  Sliders,
  Send,
  Search,
  BookOpen,
  PenTool,
  Image as ImageIcon,
  Rocket,
  Check,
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

const AI_AGENTS = [
  { num: "01", name: "Orion", role: "SERP & Intent", icon: Search },
  { num: "02", name: "Veritas", role: "Fact Grounding", icon: BookOpen },
  { num: "03", name: "Minerva", role: "Long-Form Draft", icon: PenTool },
  { num: "04", name: "DaVinci", role: "WebP Hero Art", icon: ImageIcon },
  { num: "05", name: "Aegis", role: "8 QA Gates", icon: ShieldCheck },
  { num: "06", name: "Hermes", role: "WP REST Push", icon: Rocket },
];

export function OverviewTab() {
  const { showToast } = useToast();
  const { user, refreshUser } = useAuth();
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
    showToast("Triggering 6-stage article publishing pipeline...", "info");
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

  const monthlyQuota = stats?.monthlyQuota ?? (stats?.tierName === "free" ? 3 : 30);
  const usedQuota = stats?.usedQuota || 0;
  const remainingQuota = stats?.remainingQuota ?? Math.max(0, monthlyQuota - usedQuota);
  const quotaPercent = Math.min(100, Math.round((usedQuota / Math.max(1, monthlyQuota)) * 100));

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

  // Setup checklist milestones (only shown while setup is incomplete)
  const stepWpDone = Boolean(stats?.wpStatus?.isConnected);
  const stepKwDone = (stats?.totalKeywords ?? 0) > 0;
  const stepAutoDone = Boolean(stats?.automationStatus?.enabled);
  const showSetupLaunchpad = !loading && stats && (!stepWpDone || !stepKwDone || !stepAutoDone);
  const completedSteps = [stepWpDone, stepKwDone, stepAutoDone].filter(Boolean).length;

  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "";
  const aiModelLabel =
    stats?.automationStatus?.aiProvider?.toLowerCase() === "openai"
      ? "OpenAI Engine"
      : "Gemini 2.5 Engine";

  return (
    <div className="max-w-7xl mx-auto space-y-6 w-full pb-12">
      {/* ── SMART LAUNCHPAD CHECKLIST (AUTO-HIDES WHEN ALL 3 DONE) ───────── */}
      {showSetupLaunchpad && (
        <div
          className="rounded-[20px] p-4 sm:p-5 shadow-xs"
          style={{
            background: "linear-gradient(135deg, #fff6ef 0%, #ffffff 65%)",
            border: "1px solid rgba(242, 122, 46, 0.3)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2.5">
              <span
                className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider font-mono"
                style={{ background: "#fdece0", color: "#c6510c" }}
              >
                Quick Launch · {completedSteps}/3 Ready
              </span>
              <span className="text-sm font-extrabold text-[#1d293f]">
                Finish setting up {activeProject?.name || "your workspace"}
              </span>
            </div>
            <span className="text-xs text-[#5a6578]">Takes under 2 minutes · Zero WP plugin needed</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                num: "01",
                done: stepWpDone,
                title: "Connect WordPress Site",
                desc: stepWpDone ? cleanSiteDomain(stats?.wpStatus?.url) : "Add site URL & App Password",
                href: "/settings",
              },
              {
                num: "02",
                done: stepKwDone,
                title: "Add Target Keywords",
                desc: stepKwDone ? `${stats?.totalKeywords} keywords queued` : "Add topics or upload CSV",
                href: "/keywords",
              },
              {
                num: "03",
                done: stepAutoDone,
                title: "Enable Autopilot Drip",
                desc: stepAutoDone ? `${stats?.automationStatus?.dailyLimit}/day scheduled` : "Turn on automated daily posting",
                href: "/settings",
              },
            ].map((step) => (
              <Link
                key={step.num}
                href={step.href}
                className="flex items-center justify-between gap-3 p-3 rounded-xl transition group"
                style={{
                  background: step.done ? "#eaf9ef" : "#ffffff",
                  border: step.done ? "1px solid #bbf7d0" : "1px solid rgba(29, 41, 63, 0.1)",
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono shrink-0"
                    style={
                      step.done
                        ? { background: "#16a34a", color: "#ffffff" }
                        : { background: "#fdece0", color: "#c6510c" }
                    }
                  >
                    {step.done ? <Check className="w-3.5 h-3.5" /> : step.num}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1d293f] truncate">{step.title}</div>
                    <div className="text-[11px] text-[#5a6578] truncate">{step.desc}</div>
                  </div>
                </div>
                {!step.done && (
                  <ArrowRight className="w-3.5 h-3.5 text-[#c6510c] group-hover:translate-x-0.5 transition shrink-0" />
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ── EDITORIAL COMMAND HERO BANNER ────────────────────────────────── */}
      <div className="wp-dash-hero p-4 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-6">
          <div className="space-y-3 max-w-3xl">
            {/* Live Workspace Status Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold font-mono uppercase tracking-wide"
                style={{
                  background: "rgba(242, 122, 46, 0.18)",
                  border: "1px solid rgba(242, 122, 46, 0.42)",
                  color: "#ffba8c",
                }}
              >
                <Globe className="w-3.5 h-3.5 mr-1.5" />
                {activeProject?.name || stats?.projectName || "Primary Workspace"}
              </span>

              {stats?.wpStatus?.isConnected ? (
                <span
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
                  style={{
                    background: "rgba(22, 163, 74, 0.18)",
                    border: "1px solid rgba(110, 231, 183, 0.32)",
                    color: "#6ee7b7",
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] mr-1.5 animate-pulse" />
                  {cleanSiteDomain(stats.wpStatus.url)}
                </span>
              ) : (
                <Link
                  href="/settings"
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-200 border border-amber-400/35 hover:bg-amber-500/30 transition"
                >
                  <AlertCircle className="w-3.5 h-3.5 mr-1 text-amber-300" />
                  Connect WordPress
                </Link>
              )}

              {stats?.automationStatus?.enabled ? (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-white/10 text-[#d1fae5] border border-white/15">
                  <Zap className="w-3.5 h-3.5 mr-1 text-[#fbbf24]" />
                  Autopilot · {stats.automationStatus.dailyLimit}/day
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white/[0.06] text-[#bac7db] border border-white/10">
                  <Clock className="w-3.5 h-3.5 mr-1 text-[#8b9bb0]" />
                  Autopilot Paused
                </span>
              )}

              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white/[0.06] text-[#93c5fd] border border-white/10">
                <Sparkles className="w-3.5 h-3.5 mr-1 text-[#93c5fd]" />
                {aiModelLabel}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {firstName ? (
                <>
                  Welcome back, <span className="text-[#f27a2e]">{firstName}</span>
                </>
              ) : (
                <>
                  Autonomous Publishing <span className="text-[#f27a2e]">Command Center</span>
                </>
              )}
            </h1>
            <p className="text-[#c5d1e3] text-xs sm:text-sm leading-relaxed max-w-2xl">
              Track live RankMath 85+ publishing output, monitor your drip schedule, and launch your next researched WordPress article with one click.
            </p>

            {/* Next Scheduled Run Pill */}
            {stats?.automationStatus?.enabled && stats?.automationStatus?.nextRunTime && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#d8e1ee] font-medium pt-0.5">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
                  <span>Next scheduled release:</span>
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-lg text-white font-mono font-semibold text-[11.5px]"
                  style={{
                    background: "rgba(255, 255, 255, 0.09)",
                    border: "1px solid rgba(255, 255, 255, 0.16)",
                  }}
                >
                  {new Date(stats.automationStatus.nextRunTime).toLocaleString([], {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
                <span className="text-[#93a6c0] text-[11px]">({stats.automationStatus.timezone})</span>
              </div>
            )}
          </div>

          {/* Right Action Controls */}
          <div className="w-full lg:w-[236px] grid grid-cols-2 gap-2 shrink-0 pt-1 lg:pt-0">
            <button
              type="button"
              onClick={handleRunNow}
              disabled={running || !stats?.wpStatus?.isConnected}
              className="col-span-2 w-full inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-full text-sm font-bold text-white transition-all hover:-translate-y-0.5 disabled:opacity-55 disabled:hover:translate-y-0"
              style={{
                background: "#2563eb",
                boxShadow: "0 10px 24px -10px rgba(37, 99, 235, 0.8)",
              }}
            >
              {running ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Generating &amp; Publishing...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Generate &amp; Post Next</span>
                </>
              )}
            </button>

            <Link
              href="/keywords"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-full text-xs font-semibold text-[#e6ecf5] bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 transition whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5 text-[#ffba8c]" />
              <span>Keywords</span>
            </Link>
            <Link
              href="/settings"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-full text-xs font-semibold text-[#e6ecf5] bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 transition whitespace-nowrap"
            >
              <Sliders className="w-3.5 h-3.5 text-[#93c5fd]" />
              <span>Settings</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ── STREAMLINED 4-CARD HIGH-SIGNAL KPI GRID ──────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* KPI 1: Published & Drafts */}
        <div className="wp-dash-card wp-dash-card-hover p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5a6578] font-mono truncate">
              Published Live
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl shrink-0" style={{ background: "#eaf9ef", color: "#15803d" }}>
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1d293f]">{stats?.publishedCount ?? 0}</span>
            <span
              className="text-[10px] sm:text-[11px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full whitespace-nowrap"
              style={{ background: "#fdece0", color: "#c6510c" }}
            >
              {stats?.draftedCount ?? 0} WP drafts
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-[#5a6578] mt-1.5 sm:mt-2 font-medium leading-snug">
            Synced to WordPress REST API
          </p>
        </div>

        {/* KPI 2: Planned Queue */}
        <div className="wp-dash-card wp-dash-card-hover p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5a6578] font-mono truncate">
              Queue Backlog
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl shrink-0" style={{ background: "#eef4ff", color: "#2563eb" }}>
              <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1d293f]">{stats?.queueCount ?? 0}</span>
            <Link
              href="/keywords"
              className="text-[11px] sm:text-xs font-bold text-[#2563eb] hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              <span>Manage</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <p className="text-[11px] sm:text-xs text-[#5a6578] mt-1.5 sm:mt-2 font-medium leading-snug">
            Keywords ready for autopilot
          </p>
        </div>

        {/* KPI 3: Monthly Quota */}
        <div className="wp-dash-card wp-dash-card-hover p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5a6578] font-mono truncate">
              Monthly Credits
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl shrink-0" style={{ background: "#fdece0", color: "#c6510c" }}>
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline gap-1 sm:gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1d293f]">{remainingQuota}</span>
            <span className="text-[11px] sm:text-xs font-semibold text-[#5a6578]">/ {monthlyQuota} left</span>
          </div>
          <div className="w-full h-1.5 rounded-full overflow-hidden mt-2 bg-[#f8f3eb]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${quotaPercent}%`,
                background:
                  quotaPercent >= 95
                    ? "#dc2626"
                    : quotaPercent >= 75
                    ? "#f59e0b"
                    : "linear-gradient(90deg, #fbbf24, #f27a2e)",
              }}
            />
          </div>
          <div className="text-[10.5px] sm:text-[11px] text-[#5a6578] mt-1.5 font-medium flex items-center justify-between gap-1">
            <span className="capitalize truncate">{stats?.tierName || "free"} plan</span>
            <span className="font-mono font-semibold text-[#1d293f] shrink-0">{usedQuota} used</span>
          </div>
        </div>

        {/* KPI 4: Pipeline Reliability & Target Site */}
        <div className="wp-dash-card wp-dash-card-hover p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5a6578] font-mono truncate">
              Reliability
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl shrink-0" style={{ background: "#162033", color: "#6ee7b7" }}>
              <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1d293f]">{stats?.successRate ?? 100}%</span>
            {stats?.avgDurationSeconds ? (
              <span className="text-[10.5px] sm:text-[11px] font-mono font-semibold text-[#5a6578]">
                ~{stats.avgDurationSeconds}s avg
              </span>
            ) : null}
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-center gap-1.5 text-[11px] sm:text-xs truncate">
            {stats?.wpStatus?.isConnected ? (
              <span className="inline-flex items-center gap-1.5 text-[#15803d] font-semibold truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] shrink-0" />
                <span className="truncate">{cleanSiteDomain(stats.wpStatus.url)}</span>
              </span>
            ) : (
              <Link href="/settings" className="text-[#c6510c] font-bold hover:underline truncate">
                Connect target site →
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* ── TWO-COLUMN CORE WORKSPACE: ENGINE TELEMETRY & UPCOMING QUEUE ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (7 cols): Autopilot Status + 6-Agent Fleet */}
        <div className="lg:col-span-7 wp-dash-card p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#1d293f]/[0.08]">
            <div className="flex items-center space-x-2.5 sm:space-x-3 min-w-0">
              <div className="p-2 sm:p-2.5 rounded-xl shrink-0" style={{ background: "#fdece0", color: "#c6510c" }}>
                <Cpu className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-extrabold text-[#1d293f] truncate">
                  Autopilot Engine &amp; 6-Agent Fleet
                </h2>
                <p className="text-[11px] sm:text-xs text-[#5a6578] truncate">Live publishing posture for this WordPress project</p>
              </div>
            </div>

            <Link
              href="/settings"
              className="text-xs font-bold text-[#2563eb] hover:text-[#1d4ed8] inline-flex items-center gap-1 shrink-0"
            >
              <span>Configure</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* 2x2 Warm Telemetry Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <div className="p-3 sm:p-3.5 rounded-xl bg-[#fdf8f0] border border-[#1d293f]/[0.08] space-y-1.5 min-w-0">
              <div className="text-[10px] sm:text-[10.5px] font-bold text-[#5a6578] uppercase tracking-wider font-mono truncate">
                Autopilot State
              </div>
              <div>
                {stats?.automationStatus?.enabled ? (
                  <span
                    className="inline-flex items-center text-[11px] sm:text-xs font-bold px-2 sm:px-2.5 py-0.5 rounded-full"
                    style={{ background: "#eaf9ef", color: "#15803d", border: "1px solid #bbf7d0" }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] mr-1.5 animate-pulse shrink-0" />
                    <span className="truncate">Active · {stats.automationStatus.dailyLimit}/day</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center text-[11px] sm:text-xs font-bold text-[#5a6578] bg-white border border-[#1d293f]/15 px-2 sm:px-2.5 py-0.5 rounded-full">
                    Paused
                  </span>
                )}
              </div>
            </div>

            <div className="p-3 sm:p-3.5 rounded-xl bg-[#fdf8f0] border border-[#1d293f]/[0.08] space-y-1.5 min-w-0">
              <div className="text-[10px] sm:text-[10.5px] font-bold text-[#5a6578] uppercase tracking-wider font-mono truncate">
                Publishing Mode
              </div>
              <div>
                {stats?.automationStatus?.publishPosture === "auto_publish" ? (
                  <span
                    className="inline-flex items-center text-[11px] sm:text-xs font-bold px-2 sm:px-2.5 py-0.5 rounded-full"
                    style={{ background: "#eaf9ef", color: "#15803d", border: "1px solid #bbf7d0" }}
                  >
                    <Send className="w-3 h-3 mr-1 shrink-0" />
                    <span className="truncate">Auto-Publish</span>
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center text-[11px] sm:text-xs font-bold px-2 sm:px-2.5 py-0.5 rounded-full"
                    style={{ background: "#eef4ff", color: "#2563eb", border: "1px solid rgba(37,99,235,0.25)" }}
                  >
                    <FileText className="w-3 h-3 mr-1 shrink-0" />
                    <span className="truncate">WP Draft</span>
                  </span>
                )}
              </div>
            </div>

            <div className="p-3 sm:p-3.5 rounded-xl bg-[#fdf8f0] border border-[#1d293f]/[0.08] space-y-1 min-w-0">
              <div className="text-[10px] sm:text-[10.5px] font-bold text-[#5a6578] uppercase tracking-wider font-mono truncate">
                Schedule &amp; TZ
              </div>
              <div className="text-xs font-bold text-[#1d293f] truncate">
                {stats?.automationStatus?.timezone || "Asia/Kolkata"}
              </div>
              <div className="text-[10.5px] sm:text-[11px] text-[#5a6578] font-mono truncate">
                {stats?.automationStatus?.nextRunTime
                  ? `Next: ${new Date(stats.automationStatus.nextRunTime).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}`
                  : "Enable in Settings"}
              </div>
            </div>

            <div className="p-3 sm:p-3.5 rounded-xl bg-[#fdf8f0] border border-[#1d293f]/[0.08] space-y-1 min-w-0">
              <div className="text-[10px] sm:text-[10.5px] font-bold text-[#5a6578] uppercase tracking-wider font-mono truncate">
                Target Site
              </div>
              <div className="text-xs font-bold text-[#1d293f] truncate">
                {cleanSiteDomain(stats?.wpStatus?.url)}
              </div>
              {stats?.wpStatus?.url ? (
                <a
                  href={stats.wpStatus.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center text-[10.5px] sm:text-[11px] font-bold text-[#2563eb] hover:underline"
                >
                  <span>Open Site</span>
                  <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              ) : (
                <Link href="/settings" className="text-[10.5px] sm:text-[11px] font-bold text-[#c6510c] hover:underline">
                  Configure API →
                </Link>
              )}
            </div>
          </div>

          {/* Signature 6-Agent Fleet Strip */}
          <div className="pt-1">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#5a6578] font-mono">
                Active Autonomous Pipeline Agents
              </span>
              <span
                className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full font-mono"
                style={{ background: "#eaf9ef", color: "#15803d" }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
                6 / 6 READY
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {AI_AGENTS.map((agent) => {
                const Icon = agent.icon;
                return (
                  <div
                    key={agent.num}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-[#1d293f]/[0.09] hover:border-[#f27a2e]/40 transition"
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: "#fdf8f0", color: "#c6510c", border: "1px solid rgba(242,122,46,0.22)" }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#1d293f] leading-tight truncate">
                        {agent.name}
                      </div>
                      <div className="text-[10px] text-[#5a6578] truncate">{agent.role}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Next Up in Queue */}
        <div className="lg:col-span-5 wp-dash-card p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#1d293f]/[0.08]">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl" style={{ background: "#eef4ff", color: "#2563eb" }}>
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#1d293f]">Next Up in Queue</h2>
                  <p className="text-xs text-[#5a6578]">Scheduled keywords awaiting execution</p>
                </div>
              </div>

              <Link
                href="/keywords"
                className="text-xs font-bold text-[#2563eb] hover:text-[#1d4ed8] inline-flex items-center gap-1"
              >
                <span>All ({stats?.queueCount ?? 0})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {stats?.upcomingPlanned && stats.upcomingPlanned.length > 0 ? (
                stats.upcomingPlanned.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-[#fdf8f0] hover:bg-[#faf2e4] border border-[#1d293f]/[0.08] transition flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <span
                        className="w-7 h-7 rounded-lg text-[11px] font-extrabold font-mono flex items-center justify-center shrink-0"
                        style={{ background: "#fdece0", color: "#c6510c" }}
                      >
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1d293f] truncate">{item.keyword}</div>
                        <div className="text-[11px] text-[#5a6578] truncate flex items-center gap-1.5 mt-0.5">
                          <span className="font-medium">{item.cluster || "General"}</span>
                          <span>•</span>
                          <span className="capitalize">{item.canonical_category || "Article"}</span>
                        </div>
                      </div>
                    </div>

                    <span
                      className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full shrink-0"
                      style={{
                        background: "#ffffff",
                        color: "#1d293f",
                        border: "1px solid rgba(29,41,63,0.12)",
                      }}
                    >
                      P{item.priority || 1}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center space-y-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto"
                    style={{ background: "#fdece0", color: "#c6510c" }}
                  >
                    <Layers className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#1d293f]">Your publishing queue is empty</p>
                    <p className="text-xs text-[#5a6578] max-w-xs mx-auto">
                      Add keywords or import a CSV so the 6-agent engine can publish articles automatically.
                    </p>
                  </div>
                  <Link
                    href="/keywords"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-[#2563eb] hover:bg-[#1d4ed8] transition shadow-sm"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add Keywords Now</span>
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-[#1d293f]/[0.08] flex items-center justify-between text-xs">
            <span className="text-[#5a6578]">Customize tone &amp; prompts</span>
            <Link href="/prompts" className="font-bold text-[#c6510c] hover:underline inline-flex items-center gap-1">
              <span>Open Prompt Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* ── RECENT ARTICLE PUBLISHING ACTIVITY TABLE ─────────────────────── */}
      <div className="wp-dash-card overflow-hidden">
        <div
          className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            background: "linear-gradient(180deg, #fdf8f0 0%, #fffdf9 100%)",
            borderBottom: "1px solid rgba(29, 41, 63, 0.08)",
          }}
        >
          <div>
            <h2 className="font-extrabold text-[#1d293f] text-base flex items-center space-x-2">
              <FileText className="w-4 h-4 text-[#f27a2e]" />
              <span>Recent Article Publishing Activity</span>
            </h2>
            <p className="text-xs text-[#5a6578] mt-0.5">Live execution audit log for generated articles</p>
          </div>

          <div className="w-full sm:w-auto flex items-center gap-2 overflow-x-auto pb-0.5 sm:pb-0">
            <div className="inline-flex rounded-full p-1 gap-1 bg-white border border-[#1d293f]/10 text-xs shrink-0">
              {(
                [
                  { id: "all", label: `All (${runs.length})` },
                  { id: "published", label: "Published" },
                  { id: "drafted", label: "Drafts" },
                  { id: "failed", label: "Failed" },
                ] as const
              ).map((tab) => {
                const active = runFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRunFilter(tab.id)}
                    className="px-3 py-1 rounded-full font-semibold transition text-[11.5px]"
                    style={
                      active
                        ? { background: "#162033", color: "#ffffff" }
                        : { color: "#5a6578" }
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="text-xs font-bold text-[#1d293f] hover:text-[#2563eb] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#1d293f]/12 hover:border-[#2563eb]/40 transition"
              title="Refresh activity logs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="bg-[#faf2e4]/45 hover:bg-[#faf2e4]/45">
              <TableHead className="font-bold text-[#5a6578] text-[11px] uppercase tracking-wider font-mono">
                Keyword
              </TableHead>
              <TableHead className="font-bold text-[#5a6578] text-[11px] uppercase tracking-wider font-mono">
                Status
              </TableHead>
              <TableHead className="font-bold text-[#5a6578] text-[11px] uppercase tracking-wider font-mono">
                WordPress Article
              </TableHead>
              <TableHead className="font-bold text-[#5a6578] text-[11px] uppercase tracking-wider font-mono">
                Duration
              </TableHead>
              <TableHead className="font-bold text-[#5a6578] text-[11px] uppercase tracking-wider font-mono">
                Completed At
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-[#5a6578]">
                  <div className="flex items-center justify-center space-x-2 text-xs font-medium">
                    <RefreshCw className="w-4 h-4 animate-spin text-[#2563eb]" />
                    <span>Loading real-time execution logs...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredRuns.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-[#5a6578] text-xs">
                  {runFilter === "all"
                    ? 'No execution runs recorded yet. Click "Generate & Post Next" to publish your first article!'
                    : `No ${runFilter} runs found in activity history.`}
                </TableCell>
              </TableRow>
            ) : (
              filteredRuns.map((run) => (
                <TableRow key={run.id} className="hover:bg-[#fdf8f0]/75 transition text-xs">
                  <TableCell className="font-bold text-[#1d293f] max-w-xs truncate">
                    {run.keyword_text}
                  </TableCell>
                  <TableCell>
                    {run.status === "drafted" ? (
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold text-[11px]"
                        style={{ background: "#fdece0", color: "#c6510c", border: "1px solid rgba(242,122,46,0.3)" }}
                      >
                        WP Draft
                      </span>
                    ) : run.status === "published" || run.status === "success" ? (
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold text-[11px]"
                        style={{ background: "#eaf9ef", color: "#15803d", border: "1px solid #bbf7d0" }}
                      >
                        Published Live
                      </span>
                    ) : run.status === "cost_blocked" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold text-[11px] bg-amber-100 text-amber-800">
                        Quota Exceeded
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold text-[11px] bg-rose-50 text-rose-700 border border-rose-200"
                        title={run.fail_reasons || ""}
                      >
                        Failed
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    {run.wp_post_url ? (
                      <a
                        href={run.wp_post_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#2563eb] hover:text-[#1d4ed8] hover:underline"
                      >
                        <span>
                          {run.status === "drafted" ? "View WP Draft" : "View Live Article"}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="text-[#94a3b8] text-xs">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-[#5a6578] text-xs font-mono font-semibold">
                    {run.duration_seconds ? `${run.duration_seconds}s` : "—"}
                  </TableCell>
                  <TableCell className="text-[#5a6578] text-xs whitespace-nowrap">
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
