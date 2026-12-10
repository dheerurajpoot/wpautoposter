"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { apiFetch, PipelineRunRecord, UserProfile, AdminSupportTicketRecord } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ShieldCheck,
  Users,
  CreditCard,
  Server,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Clock,
  ArrowRight,
  Database,
  Layers,
  CalendarClock,
  LifeBuoy,
  Globe,
  CheckCircle2,
  AlertTriangle,
  Wallet,
  Cpu,
  Activity,
} from "lucide-react";

interface AdminErroredSite {
  id: string;
  name: string;
  wp_base_url: string;
  user_full_name: string;
  user_email: string;
  user_tier: string;
  is_wp_configured: boolean;
  has_active_error: boolean;
  latest_error: string | null;
  latest_error_at: string | null;
}

interface AdminOverviewData {
  metrics: {
    totalUsers: number;
    totalPaidUsers: number;
    totalFreeUsers: number;
    totalSuspendedUsers: number;
    totalKeywords: number;
    totalPublished: number;
    payuRevenueINR: number;
    usdtRevenueUSD: number;
    pendingCryptoCount: number;
    activeAutomatedTenants: number;
    globalSuccessRate: number;
  };
  planBreakdown?: {
    free: number;
    starter: number;
    pro: number;
    agency: number;
    custom: number;
    expired: number;
    suspended: number;
  };
  siteStats?: {
    connectedSites: number;
    healthySites: number;
    erroredSites: number;
    cronActiveSites: number;
    plannedKeywords: number;
    failedKeywords: number;
  };
  supportStats?: {
    total: number;
    open: number;
    inProgress: number;
    answered: number;
    resolved: number;
    unreadByAdmin: number;
  };
  erroredSites?: AdminErroredSite[];
  recentTickets?: AdminSupportTicketRecord[];
  recentUsers: UserProfile[];
  recentRuns: PipelineRunRecord[];
  pendingCrypto: any[];
  systemHealth: {
    databaseMode: string;
    schedulerStatus: string;
    nodeVersion: string;
    uptimeSeconds: number;
    memoryUsageMB?: number;
  };
}

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function formatRelative(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "—";
  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 14) return `${days}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function cleanDomain(url?: string): string {
  if (!url) return "—";
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  }
}

export function AdminDashboardTab() {
  const { showToast } = useToast();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [opsTab, setOpsTab] = useState<"support" | "sites" | "crypto">("support");
  const [runFilter, setRunFilter] = useState<"all" | "success" | "failed">("all");

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<AdminOverviewData>("/api/admin/overview");
      setData(res);
    } catch (err: any) {
      showToast(err.message || "Failed to load admin overview", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const metrics = data?.metrics;
  const system = data?.systemHealth;
  const planBreakdown = data?.planBreakdown;
  const siteStats = data?.siteStats;
  const supportStats = data?.supportStats;

  const totalUsers = metrics?.totalUsers ?? 0;
  const paidConversion = totalUsers > 0 ? Math.round(((metrics?.totalPaidUsers ?? 0) / totalUsers) * 100) : 0;

  const pendingCryptoCount = metrics?.pendingCryptoCount ?? 0;
  const unreadSupportCount = supportStats?.unreadByAdmin ?? 0;
  const erroredSitesCount = siteStats?.erroredSites ?? 0;
  const failedKeywordsCount = siteStats?.failedKeywords ?? 0;
  const totalAttention = pendingCryptoCount + unreadSupportCount + erroredSitesCount;

  const filteredRuns = useMemo(() => {
    const list = data?.recentRuns || [];
    if (runFilter === "all") return list.slice(0, 8);
    if (runFilter === "success") {
      return list.filter((r) => r.status === "success" || r.status === "published" || r.status === "drafted").slice(0, 8);
    }
    return list.filter((r) => r.status === "failed" || r.status === "cost_blocked").slice(0, 8);
  }, [data?.recentRuns, runFilter]);

  const tierBars = [
    { label: "Agency Scale", count: planBreakdown?.agency ?? 0, color: "#2563eb", bg: "#eef4ff" },
    { label: "Pro Publisher", count: planBreakdown?.pro ?? 0, color: "#f27a2e", bg: "#fdece0" },
    { label: "Starter", count: planBreakdown?.starter ?? 0, color: "#16a34a", bg: "#eaf9ef" },
    { label: "Free Trial", count: planBreakdown?.free ?? 0, color: "#64748b", bg: "#f1f5f9" },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* ── EXECUTIVE COMMAND HERO BANNER ────────────────────────────────── */}
      <div className="wp-dash-hero p-4 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider font-mono"
                style={{
                  background: "rgba(242, 122, 46, 0.18)",
                  border: "1px solid rgba(242, 122, 46, 0.42)",
                  color: "#ffba8c",
                }}
              >
                <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                Root Platform Control
              </span>
              <span
                className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
                style={{
                  background: "rgba(22, 163, 74, 0.18)",
                  border: "1px solid rgba(110, 231, 183, 0.32)",
                  color: "#6ee7b7",
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] mr-1.5 animate-pulse" />
                Engine Nominal
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-white/[0.06] text-[#c5d1e3] border border-white/10">
                Uptime: {system?.uptimeSeconds ? formatUptime(system.uptimeSeconds) : "—"}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Platform <span className="text-[#f27a2e]">Command Center</span>
            </h1>
            <p className="text-[#c5d1e3] text-xs sm:text-sm max-w-2xl leading-relaxed">
              Unified multi-tenant operations overview: monitor subscriber revenue, connected WordPress health, active support tickets, and live AI pipeline execution.
            </p>
          </div>

          <div className="w-full lg:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold text-[#e6ecf5] bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 transition whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>

            <Link
              href="/admin/support"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold text-white transition hover:-translate-y-0.5 whitespace-nowrap"
              style={{
                background: "#f27a2e",
                boxShadow: "0 10px 22px -10px rgba(242,122,46,0.75)",
              }}
            >
              <LifeBuoy className="w-3.5 h-3.5 shrink-0" />
              <span>Support Desk</span>
              {unreadSupportCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10.5px] font-mono bg-[#162033] text-[#ffba8c]">
                  {unreadSupportCount}
                </span>
              )}
            </Link>

            <Link
              href="/admin/subscriptions"
              className="col-span-2 sm:col-span-1 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold text-white transition hover:-translate-y-0.5 whitespace-nowrap"
              style={{
                background: "#2563eb",
                boxShadow: "0 10px 22px -10px rgba(37,99,235,0.75)",
              }}
            >
              <CreditCard className="w-3.5 h-3.5 shrink-0" />
              <span>Subscriptions</span>
              {pendingCryptoCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10.5px] font-mono bg-white text-[#1d4ed8]">
                  {pendingCryptoCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Live Action-Needed Strip */}
        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2.5 text-xs">
          {totalAttention === 0 && failedKeywordsCount === 0 ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[#6ee7b7] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              All systems healthy — zero pending approvals, site errors, or unread tickets
            </span>
          ) : (
            <>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#93a6c0] mr-1">
                Action Queue:
              </span>
              <Link
                href="/admin/subscriptions"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition font-semibold"
                style={
                  pendingCryptoCount > 0
                    ? { background: "rgba(251,191,36,0.18)", border: "1px solid rgba(251,191,36,0.4)", color: "#fde68a" }
                    : { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#bac7db" }
                }
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>{pendingCryptoCount} Pending Crypto</span>
              </Link>
              <Link
                href="/admin/support"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition font-semibold"
                style={
                  unreadSupportCount > 0
                    ? { background: "rgba(242,122,46,0.2)", border: "1px solid rgba(242,122,46,0.45)", color: "#ffba8c" }
                    : { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#bac7db" }
                }
              >
                <LifeBuoy className="w-3.5 h-3.5" />
                <span>{unreadSupportCount} Unread Support</span>
              </Link>
              <Link
                href="/admin/users"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition font-semibold"
                style={
                  erroredSitesCount > 0
                    ? { background: "rgba(239,68,68,0.18)", border: "1px solid rgba(248,113,113,0.4)", color: "#fecaca" }
                    : { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#bac7db" }
                }
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{erroredSitesCount} Site Alerts</span>
              </Link>
              {failedKeywordsCount > 0 && (
                <Link
                  href="/admin/keywords"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/12 text-[#fca5a5] hover:bg-white/10 transition font-semibold"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{failedKeywordsCount} Failed Keywords</span>
                </Link>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── 4-CARD EXECUTIVE KPI GRID ────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* KPI 1: Tenants & Conversion */}
        <div className="wp-dash-card wp-dash-card-hover p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5a6578] font-mono truncate">
              Total Tenants
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl shrink-0" style={{ background: "#eef4ff", color: "#2563eb" }}>
              <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1d293f]">{totalUsers}</span>
            <span
              className="text-[10px] sm:text-[11px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full font-mono"
              style={{ background: "#eaf9ef", color: "#15803d" }}
            >
              {paidConversion}% paid
            </span>
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-[#5a6578] font-medium flex-wrap">
            <span className="text-[#2563eb] font-bold">{metrics?.totalPaidUsers ?? 0} Paid</span>
            <span>•</span>
            <span>{metrics?.totalFreeUsers ?? 0} Free</span>
            {(metrics?.totalSuspendedUsers ?? 0) > 0 && (
              <>
                <span>•</span>
                <span className="text-rose-600 font-semibold">{metrics?.totalSuspendedUsers} Suspended</span>
              </>
            )}
          </div>
        </div>

        {/* KPI 2: Realized Revenue */}
        <div className="wp-dash-card wp-dash-card-hover p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5a6578] font-mono truncate">
              Revenue
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl shrink-0" style={{ background: "#eaf9ef", color: "#15803d" }}>
              <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-3xl font-extrabold text-[#1d293f] truncate">
            ₹{(metrics?.payuRevenueINR ?? 0).toLocaleString()}
          </div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center justify-between gap-1 text-[11px] sm:text-xs">
            <span className="font-bold text-[#15803d] font-mono">
              + ${(metrics?.usdtRevenueUSD ?? 0).toLocaleString()} USDT
            </span>
            {pendingCryptoCount > 0 ? (
              <Link
                href="/admin/subscriptions"
                className="text-[10.5px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: "#fdece0", color: "#c6510c" }}
              >
                {pendingCryptoCount} pending
              </Link>
            ) : (
              <span className="text-[10.5px] sm:text-[11px] text-[#5a6578]">All verified</span>
            )}
          </div>
        </div>

        {/* KPI 3: Articles & Reliability */}
        <div className="wp-dash-card wp-dash-card-hover p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5a6578] font-mono truncate">
              Articles Live
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl shrink-0" style={{ background: "#fdece0", color: "#c6510c" }}>
              <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1d293f]">{metrics?.totalPublished ?? 0}</span>
            <span
              className="text-[10px] sm:text-[11px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full font-mono"
              style={{ background: "#eaf9ef", color: "#15803d" }}
            >
              {metrics?.globalSuccessRate ?? 100}% ok
            </span>
          </div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs text-[#5a6578] font-medium">
            <span>{siteStats?.plannedKeywords ?? 0} queued</span>
            <span>•</span>
            <span>{metrics?.totalKeywords ?? 0} KWs</span>
          </div>
        </div>

        {/* KPI 4: Connected Sites & Automation */}
        <div className="wp-dash-card wp-dash-card-hover p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5a6578] font-mono truncate">
              WP Sites
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl shrink-0" style={{ background: "#162033", color: "#6ee7b7" }}>
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1d293f]">
              {siteStats?.connectedSites ?? 0}
            </span>
            <span className="text-[11px] sm:text-xs font-semibold text-[#15803d]">
              {siteStats?.cronActiveSites ?? metrics?.activeAutomatedTenants ?? 0} cron
            </span>
          </div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center justify-between gap-1 text-[11px] sm:text-xs">
            <span className="text-[#5a6578] font-medium">
              {siteStats?.healthySites ?? 0} healthy
            </span>
            {erroredSitesCount > 0 ? (
              <Link
                href="/admin/users"
                className="text-[10.5px] sm:text-[11px] font-bold text-rose-600 hover:underline"
              >
                {erroredSitesCount} errors →
              </Link>
            ) : (
              <span className="text-[10.5px] sm:text-[11px] font-semibold text-[#15803d]">0 errors</span>
            )}
          </div>
        </div>
      </div>

      {/* ── MID ROW: TIER DISTRIBUTION + LIVE OPERATIONS INBOX ───────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left (5 cols): Plan Breakdown & System Health */}
        <div className="lg:col-span-5 space-y-5">
          {/* Subscriber Tier Breakdown */}
          <div className="wp-dash-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1d293f]/[0.08]">
              <div>
                <h2 className="text-base font-extrabold text-[#1d293f]">Subscriber Tier Breakdown</h2>
                <p className="text-xs text-[#5a6578]">Active distribution across plans</p>
              </div>
              <Link href="/admin/users" className="text-xs font-bold text-[#2563eb] hover:underline">
                All Users →
              </Link>
            </div>

            <div className="space-y-3">
              {tierBars.map((tier) => {
                const pct = totalUsers > 0 ? Math.round((tier.count / totalUsers) * 100) : 0;
                return (
                  <div key={tier.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1d293f]">{tier.label}</span>
                      <span className="font-mono text-[#5a6578]">
                        <strong className="text-[#1d293f]">{tier.count}</strong> ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full overflow-hidden bg-[#f8f3eb]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(pct, tier.count > 0 ? 4 : 0)}%`, background: tier.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#1d293f]/[0.08] flex items-center justify-between text-xs">
              <span className="text-[#5a6578]">
                Expired: <strong className="text-[#c6510c]">{planBreakdown?.expired ?? 0}</strong>
              </span>
              <span className="text-[#5a6578]">
                Suspended: <strong className="text-rose-600">{planBreakdown?.suspended ?? 0}</strong>
              </span>
              <span className="text-[#5a6578]">
                Automated: <strong className="text-[#15803d]">{metrics?.activeAutomatedTenants ?? 0}</strong>
              </span>
            </div>
          </div>

          {/* Compact Infrastructure Telemetry */}
          <div className="wp-dash-card p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#1d293f] flex items-center gap-2">
                <Server className="w-4 h-4 text-[#f27a2e]" />
                <span>Cloud Runtime Telemetry</span>
              </h2>
              <span
                className="inline-flex items-center gap-1.5 text-[10.5px] font-bold font-mono px-2.5 py-0.5 rounded-full"
                style={{ background: "#eaf9ef", color: "#15803d" }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse" />
                ONLINE
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#fdf8f0] border border-[#1d293f]/[0.08]">
                <div className="text-[10px] font-bold uppercase font-mono text-[#5a6578] flex items-center gap-1">
                  <Database className="w-3 h-3 text-[#2563eb]" /> Database
                </div>
                <div className="font-bold text-[#1d293f] mt-1 truncate">
                  {system?.databaseMode?.includes("Supabase") ? "Supabase Cloud" : "SQLite Local"}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#fdf8f0] border border-[#1d293f]/[0.08]">
                <div className="text-[10px] font-bold uppercase font-mono text-[#5a6578] flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#16a34a]" /> Uptime
                </div>
                <div className="font-bold text-[#1d293f] font-mono mt-1">
                  {system?.uptimeSeconds ? formatUptime(system.uptimeSeconds) : "Active"}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#fdf8f0] border border-[#1d293f]/[0.08]">
                <div className="text-[10px] font-bold uppercase font-mono text-[#5a6578] flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-[#f27a2e]" /> Node.js
                </div>
                <div className="font-bold text-[#1d293f] font-mono mt-1">
                  {system?.nodeVersion || "v22"}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#fdf8f0] border border-[#1d293f]/[0.08]">
                <div className="text-[10px] font-bold uppercase font-mono text-[#5a6578] flex items-center gap-1">
                  <Activity className="w-3 h-3 text-[#2563eb]" /> Memory RSS
                </div>
                <div className="font-bold text-[#1d293f] font-mono mt-1">
                  {system?.memoryUsageMB ? `${system.memoryUsageMB} MB` : "Nominal"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right (7 cols): Live Operations Inbox (Support / Site Errors / Pending Crypto) */}
        <div className="lg:col-span-7 wp-dash-card overflow-hidden flex flex-col">
          <div
            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{
              background: "linear-gradient(180deg, #fdf8f0 0%, #fffdf9 100%)",
              borderBottom: "1px solid rgba(29, 41, 63, 0.08)",
            }}
          >
            <div>
              <h2 className="text-base font-extrabold text-[#1d293f]">Live Operations Queue</h2>
              <p className="text-xs text-[#5a6578]">Latest support requests, site alerts &amp; crypto verifications</p>
            </div>

            <div className="inline-flex rounded-full p-1 gap-1 bg-white border border-[#1d293f]/10 text-xs">
              <button
                type="button"
                onClick={() => setOpsTab("support")}
                className="px-3 py-1 rounded-full font-bold transition text-[11.5px] inline-flex items-center gap-1.5"
                style={opsTab === "support" ? { background: "#162033", color: "#fff" } : { color: "#5a6578" }}
              >
                <span>Support</span>
                {unreadSupportCount > 0 && (
                  <span className="px-1.5 rounded-full text-[10px] bg-[#f27a2e] text-white font-mono">
                    {unreadSupportCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setOpsTab("sites")}
                className="px-3 py-1 rounded-full font-bold transition text-[11.5px] inline-flex items-center gap-1.5"
                style={opsTab === "sites" ? { background: "#162033", color: "#fff" } : { color: "#5a6578" }}
              >
                <span>Site Alerts</span>
                {erroredSitesCount > 0 && (
                  <span className="px-1.5 rounded-full text-[10px] bg-rose-500 text-white font-mono">
                    {erroredSitesCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setOpsTab("crypto")}
                className="px-3 py-1 rounded-full font-bold transition text-[11.5px] inline-flex items-center gap-1.5"
                style={opsTab === "crypto" ? { background: "#162033", color: "#fff" } : { color: "#5a6578" }}
              >
                <span>Crypto</span>
                {pendingCryptoCount > 0 && (
                  <span className="px-1.5 rounded-full text-[10px] bg-amber-500 text-[#162033] font-mono">
                    {pendingCryptoCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex-1">
            {opsTab === "support" && (
              <div className="space-y-2.5">
                {!data?.recentTickets || data.recentTickets.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <div
                      className="w-11 h-11 rounded-2xl mx-auto flex items-center justify-center"
                      style={{ background: "#eaf9ef", color: "#15803d" }}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-bold text-[#1d293f]">Support inbox is clear</p>
                    <p className="text-xs text-[#5a6578]">New customer support requests will appear here immediately.</p>
                  </div>
                ) : (
                  <>
                    {data.recentTickets.map((t) => (
                      <Link
                        key={t.id}
                        href="/admin/support"
                        className="block p-3.5 rounded-xl border transition hover:border-[#f27a2e]/50"
                        style={{
                          background: t.unread_by_admin ? "#fff8f2" : "#fdf8f0",
                          borderColor: t.unread_by_admin ? "rgba(242,122,46,0.35)" : "rgba(29,41,63,0.08)",
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {t.unread_by_admin && (
                              <span className="w-2 h-2 rounded-full bg-[#f27a2e] shrink-0" />
                            )}
                            <span className="text-xs font-extrabold text-[#1d293f] truncate">{t.subject}</span>
                          </div>
                          <span className="text-[10.5px] font-mono text-[#5a6578] shrink-0">
                            {formatRelative(t.last_message_at)}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-[#5a6578]">
                          <span className="truncate">
                            <strong className="text-[#1d293f]">{t.user_full_name}</strong> ({t.user_email})
                          </span>
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold capitalize shrink-0"
                            style={
                              t.status === "answered"
                                ? { background: "#eaf9ef", color: "#15803d" }
                                : t.status === "resolved"
                                ? { background: "#f1f5f9", color: "#475569" }
                                : { background: "#fdece0", color: "#c6510c" }
                            }
                          >
                            {t.status.replace("_", " ")}
                          </span>
                        </div>
                      </Link>
                    ))}
                    <div className="pt-2 text-right">
                      <Link href="/admin/support" className="text-xs font-bold text-[#2563eb] hover:underline">
                        Open Full Support Desk →
                      </Link>
                    </div>
                  </>
                )}
              </div>
            )}

            {opsTab === "sites" && (
              <div className="space-y-2.5">
                {!data?.erroredSites || data.erroredSites.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <div
                      className="w-11 h-11 rounded-2xl mx-auto flex items-center justify-center"
                      style={{ background: "#eaf9ef", color: "#15803d" }}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-bold text-[#1d293f]">All connected WordPress sites healthy</p>
                    <p className="text-xs text-[#5a6578]">Zero active 401/403 authentication or publishing alerts.</p>
                  </div>
                ) : (
                  <>
                    {data.erroredSites.map((site) => (
                      <Link
                        key={site.id}
                        href="/admin/users"
                        className="block p-3.5 rounded-xl bg-rose-50/50 border border-rose-200/80 hover:border-rose-300 transition"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <Globe className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                            <span className="text-xs font-extrabold text-[#1d293f] truncate">
                              {cleanDomain(site.wp_base_url)}
                            </span>
                            <span className="text-[10.5px] text-[#5a6578] truncate">
                              ({site.user_full_name})
                            </span>
                          </div>
                          <span className="text-[10.5px] font-mono text-rose-600 shrink-0">
                            {formatRelative(site.latest_error_at)}
                          </span>
                        </div>
                        {site.latest_error && (
                          <p className="text-[11.5px] text-rose-800 mt-1.5 line-clamp-2 font-mono">
                            {site.latest_error}
                          </p>
                        )}
                      </Link>
                    ))}
                    <div className="pt-2 text-right">
                      <Link href="/admin/users" className="text-xs font-bold text-[#2563eb] hover:underline">
                        Diagnose All Sites in Users &amp; Sites →
                      </Link>
                    </div>
                  </>
                )}
              </div>
            )}

            {opsTab === "crypto" && (
              <div className="space-y-2.5">
                {!data?.pendingCrypto || data.pendingCrypto.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <div
                      className="w-11 h-11 rounded-2xl mx-auto flex items-center justify-center"
                      style={{ background: "#eaf9ef", color: "#15803d" }}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-bold text-[#1d293f]">No pending USDT verifications</p>
                    <p className="text-xs text-[#5a6578]">All submitted crypto transactions have been processed.</p>
                  </div>
                ) : (
                  <>
                    {data.pendingCrypto.map((p: any) => (
                      <Link
                        key={p.id}
                        href="/admin/subscriptions"
                        className="block p-3.5 rounded-xl bg-[#fff8f2] border border-[#f27a2e]/30 hover:border-[#f27a2e] transition"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#1d293f]">
                            ${p.amount} {p.currency || "USDT"} · <span className="capitalize">{p.tier_requested}</span> Plan
                          </span>
                          <span
                            className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full"
                            style={{ background: "#fdece0", color: "#c6510c" }}
                          >
                            {p.crypto_network || "TRC20"} · PENDING
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-[#5a6578]">
                          <span className="font-mono truncate max-w-[260px]">
                            TX: {p.crypto_tx_hash || p.id}
                          </span>
                          <span>{formatRelative(p.created_at)}</span>
                        </div>
                      </Link>
                    ))}
                    <div className="pt-2 text-right">
                      <Link href="/admin/subscriptions" className="text-xs font-bold text-[#2563eb] hover:underline">
                        Verify in Subscriptions Hub →
                      </Link>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── QUICK ADMIN MODULES ROW ──────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Link href="/admin/keywords" className="wp-dash-card wp-dash-card-hover p-3.5 sm:p-5 group">
          <div className="flex items-center justify-between">
            <div className="p-2 sm:p-2.5 rounded-xl" style={{ background: "#eaf9ef", color: "#15803d" }}>
              <CalendarClock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#5a6578] group-hover:text-[#15803d] group-hover:translate-x-1 transition" />
          </div>
          <div className="mt-2.5 sm:mt-3.5 font-extrabold text-[#1d293f] text-xs sm:text-sm">Keywords &amp; Schedules</div>
          <p className="text-[11px] sm:text-xs text-[#5a6578] mt-1 leading-snug">
            Inspect, run, retry, pause, or edit planned &amp; published keywords.
          </p>
        </Link>

        <Link href="/admin/users" className="wp-dash-card wp-dash-card-hover p-3.5 sm:p-5 group">
          <div className="flex items-center justify-between">
            <div className="p-2 sm:p-2.5 rounded-xl" style={{ background: "#eef4ff", color: "#2563eb" }}>
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#5a6578] group-hover:text-[#2563eb] group-hover:translate-x-1 transition" />
          </div>
          <div className="mt-2.5 sm:mt-3.5 font-extrabold text-[#1d293f] text-xs sm:text-sm">Users, Sites &amp; Errors</div>
          <p className="text-[11px] sm:text-xs text-[#5a6578] mt-1 leading-snug">
            Manage tenants, audit WordPress sites, &amp; diagnose 401/403 errors.
          </p>
        </Link>

        <Link href="/admin/subscriptions" className="wp-dash-card wp-dash-card-hover p-3.5 sm:p-5 group">
          <div className="flex items-center justify-between">
            <div className="p-2 sm:p-2.5 rounded-xl" style={{ background: "#fef3c7", color: "#b45309" }}>
              <CreditCard className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#5a6578] group-hover:text-[#b45309] group-hover:translate-x-1 transition" />
          </div>
          <div className="mt-2.5 sm:mt-3.5 font-extrabold text-[#1d293f] text-xs sm:text-sm">Subscriptions &amp; Pay</div>
          <p className="text-[11px] sm:text-xs text-[#5a6578] mt-1 leading-snug">
            Review PayU, USDT Crypto transactions &amp; approve upgrades.
          </p>
        </Link>

        <Link href="/admin/support" className="wp-dash-card wp-dash-card-hover p-3.5 sm:p-5 group">
          <div className="flex items-center justify-between">
            <div className="p-2 sm:p-2.5 rounded-xl" style={{ background: "#fdece0", color: "#c6510c" }}>
              <LifeBuoy className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#5a6578] group-hover:text-[#c6510c] group-hover:translate-x-1 transition" />
          </div>
          <div className="mt-2.5 sm:mt-3.5 font-extrabold text-[#1d293f] text-xs sm:text-sm">Support Desk</div>
          <p className="text-[11px] sm:text-xs text-[#5a6578] mt-1 leading-snug">
            View user requests, check site context, &amp; send solutions.
          </p>
        </Link>
      </div>

      {/* ── BOTTOM 2-COLUMN LIVE FEEDS: TENANTS & PIPELINE EXECUTION ─────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Recent User Registrations */}
        <div className="wp-dash-card overflow-hidden">
          <div
            className="p-5 flex items-center justify-between"
            style={{
              background: "linear-gradient(180deg, #fdf8f0 0%, #fffdf9 100%)",
              borderBottom: "1px solid rgba(29, 41, 63, 0.08)",
            }}
          >
            <div>
              <h2 className="font-extrabold text-[#1d293f] text-base">Recent Tenant Registrations</h2>
              <p className="text-xs text-[#5a6578] mt-0.5">Latest users onboarded to WPAutoPoster</p>
            </div>
            <Link
              href="/admin/users"
              className="text-xs text-[#2563eb] hover:text-[#1d4ed8] font-bold flex items-center space-x-1"
            >
              <span>Manage All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <Table>
            <TableHeader>
              <TableRow className="bg-[#faf2e4]/45 hover:bg-[#faf2e4]/45">
                <TableHead className="font-bold text-[#5a6578] text-[10.5px] uppercase font-mono">User</TableHead>
                <TableHead className="font-bold text-[#5a6578] text-[10.5px] uppercase font-mono">Plan</TableHead>
                <TableHead className="font-bold text-[#5a6578] text-[10.5px] uppercase font-mono">Status</TableHead>
                <TableHead className="font-bold text-[#5a6578] text-[10.5px] uppercase font-mono">Quota</TableHead>
                <TableHead className="font-bold text-[#5a6578] text-[10.5px] uppercase font-mono">Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-[#5a6578] text-xs">
                    Loading tenants...
                  </TableCell>
                </TableRow>
              ) : !data?.recentUsers || data.recentUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-[#5a6578] text-xs">
                    No users registered yet.
                  </TableCell>
                </TableRow>
              ) : (
                data.recentUsers.map((user) => {
                  const isSuspended = Boolean(user.is_suspended);
                  const isExpired = user.subscription_status === "expired";
                  return (
                    <TableRow key={user.id} className="hover:bg-[#fdf8f0]/75 transition text-xs">
                      <TableCell className="font-medium text-[#1d293f]">
                        <div className="font-bold">{user.full_name || "User"}</div>
                        <div className="text-[11px] text-[#5a6578] font-mono">{user.email}</div>
                      </TableCell>
                      <TableCell>
                        <span
                          className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold capitalize font-mono"
                          style={
                            user.subscription_tier === "agency"
                              ? { background: "#eef4ff", color: "#2563eb" }
                              : user.subscription_tier === "pro"
                              ? { background: "#fdece0", color: "#c6510c" }
                              : { background: "#f8f3eb", color: "#5a6578" }
                          }
                        >
                          {user.subscription_tier || "free"}
                        </span>
                      </TableCell>
                      <TableCell>
                        {isSuspended ? (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold">
                            Suspended
                          </span>
                        ) : isExpired ? (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                            Expired
                          </span>
                        ) : (
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                            style={{ background: "#eaf9ef", color: "#15803d" }}
                          >
                            Active
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-[#5a6578] font-mono text-[11px] font-semibold">
                        {user.used_this_month || 0} / {user.monthly_quota || 3}
                      </TableCell>
                      <TableCell className="text-[#5a6578] text-[11px] whitespace-nowrap">
                        {new Date(user.created_at).toLocaleDateString([], {
                          month: "short",
                          day: "numeric",
                          year: "2-digit",
                        })}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Right: Global Real-Time Execution Feed */}
        <div className="wp-dash-card overflow-hidden">
          <div
            className="p-5 flex flex-wrap items-center justify-between gap-2"
            style={{
              background: "linear-gradient(180deg, #fdf8f0 0%, #fffdf9 100%)",
              borderBottom: "1px solid rgba(29, 41, 63, 0.08)",
            }}
          >
            <div>
              <h2 className="font-extrabold text-[#1d293f] text-base">Global Pipeline Execution Feed</h2>
              <p className="text-xs text-[#5a6578] mt-0.5">Live publishing telemetry across all tenants</p>
            </div>
            <div className="inline-flex rounded-full p-0.5 gap-0.5 bg-white border border-[#1d293f]/10 text-[11px]">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "success", label: "Success" },
                  { id: "failed", label: "Failed" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setRunFilter(f.id)}
                  className="px-2.5 py-0.5 rounded-full font-bold transition"
                  style={runFilter === f.id ? { background: "#162033", color: "#fff" } : { color: "#5a6578" }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow className="bg-[#faf2e4]/45 hover:bg-[#faf2e4]/45">
                <TableHead className="font-bold text-[#5a6578] text-[10.5px] uppercase font-mono">Keyword</TableHead>
                <TableHead className="font-bold text-[#5a6578] text-[10.5px] uppercase font-mono">Status</TableHead>
                <TableHead className="font-bold text-[#5a6578] text-[10.5px] uppercase font-mono">Speed</TableHead>
                <TableHead className="font-bold text-[#5a6578] text-[10.5px] uppercase font-mono">Article</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-8 text-center text-[#5a6578] text-xs">
                    Loading pipeline stream...
                  </TableCell>
                </TableRow>
              ) : filteredRuns.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-8 text-center text-[#5a6578] text-xs">
                    No matching execution runs recorded.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRuns.map((run) => (
                  <TableRow key={run.id} className="hover:bg-[#fdf8f0]/75 transition text-xs">
                    <TableCell className="font-bold text-[#1d293f] truncate max-w-[190px]" title={run.keyword_text}>
                      {run.keyword_text}
                    </TableCell>
                    <TableCell>
                      {run.status === "drafted" ? (
                        <span
                          className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold"
                          style={{ background: "#fdece0", color: "#c6510c" }}
                        >
                          WP Draft
                        </span>
                      ) : run.status === "published" || run.status === "success" ? (
                        <span
                          className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold"
                          style={{ background: "#eaf9ef", color: "#15803d" }}
                        >
                          Published
                        </span>
                      ) : run.status === "cost_blocked" ? (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          Quota Limit
                        </span>
                      ) : (
                        <span
                          className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700"
                          title={run.fail_reasons || ""}
                        >
                          Failed
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-[#5a6578] font-mono text-[11px] font-semibold">
                      {run.duration_seconds ? `${run.duration_seconds}s` : "—"}
                    </TableCell>
                    <TableCell>
                      {run.wp_post_url ? (
                        <a
                          href={run.wp_post_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#2563eb] hover:underline flex items-center space-x-1 text-[11px] font-bold"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[#94a3b8] text-[11px]">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
