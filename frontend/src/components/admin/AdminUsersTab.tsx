"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  apiFetch,
  AdminUserRecord,
  AdminSiteRecord,
  AdminSiteTestResult,
  AdminUserFullDetails,
} from "@/lib/api";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Users,
  Search,
  Shield,
  Edit,
  Ban,
  CheckCircle,
  CheckCircle2,
  RefreshCw,
  Trash2,
  ExternalLink,
  Globe,
  Calendar,
  Clock,
  Zap,
  Layers,
  AlertTriangle,
  Copy,
  Check,
  Eye,
  Wifi,
  WifiOff,
  Server,
  ShieldAlert,
  Play,
  Pause,
  CalendarClock,
  KeyRound,
  CreditCard,
  Activity,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Phone,
} from "lucide-react";

function getDomainFromUrl(url?: string): string {
  if (!url || !url.trim()) return "";
  try {
    const normalized = url.trim().replace(/^(https?:)\/{1,3}/i, "https://");
    const parsed = new URL(normalized.startsWith("http") ? normalized : `https://${normalized}`);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//i, "").replace(/\/.*$/, "").replace(/^www\./, "");
  }
}

function formatRelativeTime(dateString?: string | null): string {
  if (!dateString) return "";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "";
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays <= 0) {
      if (diffHours <= 0) return diffMins <= 1 ? "Just now" : `${diffMins}m ago`;
      return `${diffHours}h ago`;
    }
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 30) return `${diffDays}d ago`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) return `${diffMonths}mo ago`;
    return `${Math.floor(diffDays / 365)}y ago`;
  } catch {
    return "";
  }
}

function formatFullDate(dateString?: string | null): string {
  if (!dateString) return "—";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

function classifyError(message?: string | null): { label: string; badgeClass: string } {
  if (!message) return { label: "Error", badgeClass: "bg-rose-100 text-rose-700 border-rose-200" };
  const lower = message.toLowerCase();
  if (lower.includes("401") || lower.includes("authentication failed") || lower.includes("unauthorized") || lower.includes("revoked") || lower.includes("application password")) {
    return { label: "Auth 401 · App Password", badgeClass: "bg-rose-100 text-rose-800 border-rose-300" };
  }
  if (lower.includes("403") || lower.includes("forbidden") || lower.includes("cloudflare") || lower.includes("waf")) {
    return { label: "403 Blocked / Permissions", badgeClass: "bg-orange-100 text-orange-800 border-orange-300" };
  }
  if (lower.includes("404") || lower.includes("rest_no_route")) {
    return { label: "404 REST API Route", badgeClass: "bg-amber-100 text-amber-800 border-amber-300" };
  }
  if (lower.includes("network") || lower.includes("timeout") || lower.includes("econn") || lower.includes("enotfound") || lower.includes("wp_create_failed") || lower.includes("fetch")) {
    return { label: "Network / WP Timeout", badgeClass: "bg-amber-100 text-amber-900 border-amber-300" };
  }
  if (lower.includes("missing") || lower.includes("not configured")) {
    return { label: "Incomplete Config", badgeClass: "bg-slate-200 text-slate-700 border-slate-300" };
  }
  return { label: "Publishing / Pipeline Error", badgeClass: "bg-rose-100 text-rose-700 border-rose-200" };
}

function isConnectionErrorText(message?: string | null): boolean {
  if (!message) return false;
  const l = message.toLowerCase();
  return (
    l.includes("401") ||
    l.includes("403") ||
    l.includes("404") ||
    l.includes("unauthorized") ||
    l.includes("authentication") ||
    l.includes("application password") ||
    l.includes("revoked") ||
    l.includes("pre-flight") ||
    l.includes("network") ||
    l.includes("timeout")
  );
}

function evaluateSiteHealth(site: AdminSiteRecord, liveTest?: AdminSiteTestResult) {
  const rawActiveErrors = site.recent_errors || [];
  const rawResolvedErrors = site.resolved_errors || [];

  // When live WP connection test succeeds (HTTP 200 OK), any active connection/auth/pre-flight error is resolved
  const activeErrors = liveTest?.ok
    ? rawActiveErrors.filter((e) => e.source === "keyword" && !isConnectionErrorText(e.message))
    : rawActiveErrors;

  const clearedByLiveTest = liveTest?.ok
    ? rawActiveErrors.filter((e) => !(e.source === "keyword" && !isConnectionErrorText(e.message)))
    : [];

  const resolvedErrors = [...clearedByLiveTest, ...rawResolvedErrors];
  const hasLiveFailure = Boolean(liveTest && !liveTest.ok);
  const hasActiveErrors = hasLiveFailure || activeErrors.length > 0;
  const primaryErrorMessage = hasLiveFailure
    ? liveTest?.error || null
    : activeErrors[0]?.message || null;

  return {
    activeErrors,
    resolvedErrors,
    hasActiveErrors,
    primaryErrorMessage,
    isVerifiedHealthy: Boolean(liveTest?.ok && !hasActiveErrors),
  };
}

export function AdminUsersTab() {
  const { user: currentAdmin } = useAuth();
  const { showToast } = useToast();

  // Top-level Admin Section Mode: Users vs Connected Sites & Health
  const [activeView, setActiveView] = useState<"users" | "sites">("users");

  // Users data
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Connected Sites data
  const [sites, setSites] = useState<AdminSiteRecord[]>([]);
  const [loadingSites, setLoadingSites] = useState(true);
  const [siteSearch, setSiteSearch] = useState("");
  const [siteHealthFilter, setSiteHealthFilter] = useState<"all" | "errors" | "incomplete" | "automated" | "healthy">("all");
  const [expandedSiteErrors, setExpandedSiteErrors] = useState<Record<string, boolean>>({});
  const [expandedResolvedLogs, setExpandedResolvedLogs] = useState<Record<string, boolean>>({});
  const [testingSiteId, setTestingSiteId] = useState<string | null>(null);
  const [testingAllSites, setTestingAllSites] = useState(false);
  const [siteTestResults, setSiteTestResults] = useState<Record<string, AdminSiteTestResult>>({});
  const [togglingCronId, setTogglingCronId] = useState<string | null>(null);

  // Users Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "quota" | "name" | "errors">("newest");

  // Full User Details Inspector Modal
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<AdminUserFullDetails | null>(null);
  const [detailsTab, setDetailsTab] = useState<"sites" | "errors" | "keywords" | "profile">("sites");
  const [runsErrorsOnly, setRunsErrorsOnly] = useState(false);

  // Edit Tier Modal State
  const [selectedUser, setSelectedUser] = useState<AdminUserRecord | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTier, setEditTier] = useState("pro");
  const [bonusQuota, setBonusQuota] = useState(0);

  // Delete User Modal State
  const [userToDelete, setUserToDelete] = useState<AdminUserRecord | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Copy email state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const data = await apiFetch<{ users: AdminUserRecord[] }>("/api/admin/users");
      setUsers(data.users || []);
    } catch (err: any) {
      showToast(err.message || "Failed to load users", "error");
    } finally {
      setLoadingUsers(false);
    }
  }, [showToast]);

  const loadSites = useCallback(async () => {
    setLoadingSites(true);
    try {
      const data = await apiFetch<{ sites: AdminSiteRecord[] }>("/api/admin/sites");
      // Only show sites that actually have a WordPress URL connected
      const connectedOnly = (data.sites || []).filter((s) => Boolean(s.wp_base_url && s.wp_base_url.trim()));
      setSites(connectedOnly);
    } catch (err: any) {
      showToast(err.message || "Failed to load connected sites", "error");
    } finally {
      setLoadingSites(false);
    }
  }, [showToast]);

  const refreshAll = () => {
    loadUsers();
    loadSites();
  };

  useEffect(() => {
    loadUsers();
    loadSites();
  }, [loadUsers, loadSites]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast("Email copied to clipboard", "success");
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Open Full User Details Inspector
  const openUserDetails = async (userId: string, initialTab: "sites" | "errors" | "keywords" | "profile" = "sites") => {
    setIsDetailsOpen(true);
    setDetailsTab(initialTab);
    setDetailsLoading(true);
    setUserDetails(null);
    try {
      const data = await apiFetch<AdminUserFullDetails>(`/api/admin/users/${userId}/details`);
      setUserDetails(data);
    } catch (err: any) {
      showToast(err.message || "Failed to load user details", "error");
      setIsDetailsOpen(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  // Live WordPress Connection Test for any site/project
  const handleTestSiteConnection = async (site: AdminSiteRecord) => {
    setTestingSiteId(site.id);
    try {
      const res = await apiFetch<AdminSiteTestResult>(`/api/admin/projects/${site.id}/test-wp`, {
        method: "POST",
      });
      setSiteTestResults((prev) => ({
        ...prev,
        [site.id]: { ...res, testedAt: new Date().toISOString() },
      }));
      if (res.ok) {
        showToast(`${site.name}: ${res.message} (${res.latencyMs}ms)`, "success");
        // Silently refresh user badges since backend marked this site verified
        apiFetch<{ users: AdminUserRecord[] }>("/api/admin/users")
          .then((d) => setUsers(d.users || []))
          .catch(() => {});
      } else {
        showToast(`${site.name}: ${res.error || "Connection failed"}`, "error");
      }
    } catch (err: any) {
      showToast(err.message || "Connection test failed", "error");
    } finally {
      setTestingSiteId(null);
    }
  };

  // Batch test all configured sites
  const handleTestAllConfiguredSites = async () => {
    const targets = sites.filter((s) => s.is_wp_configured);
    if (targets.length === 0) {
      showToast("No configured WordPress sites found to test.", "info");
      return;
    }
    setTestingAllSites(true);
    showToast(`Testing ${targets.length} configured WordPress site(s)...`, "info");
    let passed = 0;
    let failed = 0;
    for (const s of targets) {
      setTestingSiteId(s.id);
      try {
        const res = await apiFetch<AdminSiteTestResult>(`/api/admin/projects/${s.id}/test-wp`, {
          method: "POST",
        });
        setSiteTestResults((prev) => ({
          ...prev,
          [s.id]: { ...res, testedAt: new Date().toISOString() },
        }));
        if (res.ok) passed++;
        else failed++;
      } catch {
        failed++;
      }
    }
    setTestingSiteId(null);
    setTestingAllSites(false);
    showToast(`Connection audit complete: ${passed} healthy, ${failed} failed.`, failed > 0 ? "error" : "success");
  };

  // Toggle Automation (Pause / Resume Cron) on any site
  const handleToggleSiteCron = async (site: AdminSiteRecord) => {
    const nextState = !site.is_automation_enabled;
    setTogglingCronId(site.id);
    try {
      await apiFetch(`/api/admin/projects/${site.id}/automation`, {
        method: "PATCH",
        body: { is_automation_enabled: nextState } as any,
      });
      showToast(
        nextState ? `Cron automation enabled for ${site.name}` : `Cron automation paused for ${site.name}`,
        "info"
      );
      await loadSites();
      await loadUsers();
      if (userDetails && userDetails.profile.id === site.user_id) {
        const refreshed = await apiFetch<AdminUserFullDetails>(`/api/admin/users/${site.user_id}/details`);
        setUserDetails(refreshed);
      }
    } catch (err: any) {
      showToast(err.message || "Failed to update automation", "error");
    } finally {
      setTogglingCronId(null);
    }
  };

  // Edit Plan handler
  const openEditModal = (u: AdminUserRecord) => {
    setSelectedUser(u);
    setEditTier(u.subscription_tier || "starter");
    setBonusQuota(0);
    setIsEditOpen(true);
  };

  const handleUpdateTier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      await apiFetch("/api/admin/users/tier", {
        method: "POST",
        body: {
          userId: selectedUser.id,
          tier: editTier,
          bonusQuota: Number(bonusQuota),
        } as any,
      });

      showToast(`User ${selectedUser.email} updated to ${editTier} successfully!`, "success");
      setIsEditOpen(false);
      refreshAll();
    } catch (err: any) {
      showToast(err.message || "Failed to update tier", "error");
    }
  };

  // Toggle Suspend handler
  const handleToggleSuspend = async (u: AdminUserRecord) => {
    const shouldSuspend = !u.is_suspended;
    const actionLabel = shouldSuspend ? "suspend" : "reactivate";
    if (!confirm(`Are you sure you want to ${actionLabel} ${u.email}?`)) return;

    try {
      await apiFetch("/api/admin/users/suspend", {
        method: "POST",
        body: {
          userId: u.id,
          suspend: shouldSuspend,
        } as any,
      });

      showToast(`User account ${shouldSuspend ? "suspended" : "reactivated"} successfully`, "info");
      refreshAll();
    } catch (err: any) {
      showToast(err.message || "Action failed", "error");
    }
  };

  // Delete User handler
  const openDeleteModal = (u: AdminUserRecord) => {
    if (currentAdmin && currentAdmin.id === u.id) {
      showToast("Security notice: You cannot delete your own admin account.", "error");
      return;
    }
    setUserToDelete(u);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);

    try {
      await apiFetch(`/api/admin/users/${userToDelete.id}`, {
        method: "DELETE",
      });

      showToast(`User ${userToDelete.email} has been permanently deleted.`, "success");
      setIsDeleteOpen(false);
      setUserToDelete(null);
      refreshAll();
    } catch (err: any) {
      showToast(err.message || "Failed to delete user", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  // Computed user summary metrics
  const userStats = useMemo(() => {
    const total = users.length;
    const paid = users.filter((u) => u.subscription_tier && u.subscription_tier !== "free").length;
    const automated = users.filter((u) => Boolean(u.is_automation_enabled)).length;
    const suspended = users.filter((u) => Boolean(u.is_suspended)).length;
    const withErrors = users.filter((u) => Boolean(u.latest_error)).length;
    const connectedSites = sites.filter((s) => Boolean(s.wp_base_url)).length;
    return { total, paid, automated, suspended, withErrors, connectedSites };
  }, [users, sites]);

  // Computed site health metrics
  const siteStats = useMemo(() => {
    const total = sites.length;
    const configured = sites.filter((s) => s.is_wp_configured).length;
    const incomplete = sites.filter((s) => !s.is_wp_configured).length;
    const automated = sites.filter((s) => s.is_automation_enabled).length;
    const withErrors = sites.filter((s) => {
      const health = evaluateSiteHealth(s, siteTestResults[s.id]);
      return health.hasActiveErrors;
    }).length;
    return { total, configured, incomplete, automated, withErrors };
  }, [sites, siteTestResults]);

  // Filtered & Sorted Users
  const filteredUsers = useMemo(() => {
    return users
      .filter((u) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = (u.full_name || "").toLowerCase().includes(q);
          const matchEmail = (u.email || "").toLowerCase().includes(q);
          const matchSite = (u.wp_base_url || "").toLowerCase().includes(q);
          const matchAnySite = (u.sites || []).some(
            (st) => st.name.toLowerCase().includes(q) || st.wp_base_url.toLowerCase().includes(q)
          );
          const matchError = (u.latest_error || "").toLowerCase().includes(q);
          if (!matchName && !matchEmail && !matchSite && !matchAnySite && !matchError) return false;
        }

        if (tierFilter !== "all") {
          if ((u.subscription_tier || "free").toLowerCase() !== tierFilter) return false;
        }

        if (statusFilter === "active") {
          if (u.is_suspended || u.subscription_status === "expired") return false;
        } else if (statusFilter === "suspended") {
          if (!u.is_suspended) return false;
        } else if (statusFilter === "expired") {
          if (u.subscription_status !== "expired") return false;
        } else if (statusFilter === "errors") {
          if (!u.latest_error) return false;
        } else if (statusFilter === "admin") {
          if (u.role !== "admin") return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
        }
        if (sortBy === "oldest") {
          return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
        }
        if (sortBy === "quota") {
          return (b.used_this_month || 0) - (a.used_this_month || 0);
        }
        if (sortBy === "errors") {
          return ((b.failed_runs_count || 0) + (b.failed_keywords || 0)) - ((a.failed_runs_count || 0) + (a.failed_keywords || 0));
        }
        if (sortBy === "name") {
          return (a.full_name || a.email).localeCompare(b.full_name || b.email);
        }
        return 0;
      });
  }, [users, searchQuery, tierFilter, statusFilter, sortBy]);

  // Filtered Connected Sites
  const filteredSites = useMemo(() => {
    return sites
      .filter((s) => {
        const liveTest = siteTestResults[s.id];
        const health = evaluateSiteHealth(s, liveTest);
        const hasError = health.hasActiveErrors;

        if (siteHealthFilter === "errors" && !hasError) return false;
        if (siteHealthFilter === "incomplete" && s.is_wp_configured) return false;
        if (siteHealthFilter === "automated" && !s.is_automation_enabled) return false;
        if (siteHealthFilter === "healthy" && (hasError || !s.is_wp_configured)) return false;

        if (siteSearch.trim()) {
          const q = siteSearch.toLowerCase().trim();
          const haystack = [
            s.name,
            s.wp_base_url,
            s.wp_api_user,
            s.user_email,
            s.user_full_name,
            health.primaryErrorMessage,
            liveTest?.error,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        // Put sites with active errors first for immediate admin visibility
        const aErr = evaluateSiteHealth(a, siteTestResults[a.id]).hasActiveErrors ? 1 : 0;
        const bErr = evaluateSiteHealth(b, siteTestResults[b.id]).hasActiveErrors ? 1 : 0;
        if (aErr !== bErr) return bErr - aErr;
        return new Date(b.updated_at || b.created_at || 0).getTime() - new Date(a.updated_at || a.created_at || 0).getTime();
      });
  }, [sites, siteSearch, siteHealthFilter, siteTestResults]);

  return (
    <div className="space-y-6 pb-12">
      {/* ── PAGE HEADER & TOP MODE SWITCHER ──────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start space-x-3">
          <div className="p-2.5 bg-gradient-to-br from-emerald-600 to-teal-600 text-white rounded-xl shadow-md shadow-emerald-600/20 shrink-0">
            {activeView === "users" ? <Users className="w-5 h-5" /> : <Server className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center flex-wrap gap-2">
              <span>Tenants, Connected Sites &amp; Health</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                {users.length} Users · {sites.length} Sites
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Inspect user accounts, audit all connected WordPress sites, diagnose 401/403/network connection errors, and run live connection checks.
            </p>
          </div>
        </div>

        <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:items-center gap-2">
          {/* Segmented View Switcher */}
          <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold">
            <button
              onClick={() => setActiveView("users")}
              className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-lg transition whitespace-nowrap ${
                activeView === "users"
                  ? "bg-white text-emerald-800 shadow-xs border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>Users &amp; Tenants</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-700">
                {users.length}
              </span>
            </button>
            <button
              onClick={() => setActiveView("sites")}
              className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-lg transition whitespace-nowrap ${
                activeView === "sites"
                  ? "bg-white text-emerald-800 shadow-xs border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>Sites &amp; Errors</span>
              {siteStats.withErrors > 0 ? (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-100 text-rose-700 font-bold">
                  {siteStats.withErrors} issues
                </span>
              ) : (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-700">
                  {sites.length}
                </span>
              )}
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={refreshAll}
            className="w-full sm:w-auto justify-center h-9 text-xs border-slate-300 shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loadingUsers || loadingSites ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* VIEW 1: USERS & TENANTS                                           */}
      {/* ================================================================= */}
      {activeView === "users" && (
        <div className="space-y-5">
          {/* Analytics KPI Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
            <div className="bg-white p-3 sm:p-4 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-500 font-medium">
                <span className="truncate">Total Tenants</span>
                <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1.5">{userStats.total}</div>
              <div className="text-[10.5px] sm:text-[11px] text-slate-400 mt-0.5 truncate">{userStats.connectedSites} sites connected</div>
            </div>

            <div className="bg-white p-3 sm:p-4 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-[11px] sm:text-xs text-emerald-700 font-medium">
                <span className="truncate">Paid Plans</span>
                <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-emerald-700 mt-1.5">{userStats.paid}</div>
              <div className="text-[10.5px] sm:text-[11px] text-slate-400 mt-0.5 truncate">
                {userStats.total > 0 ? `${Math.round((userStats.paid / userStats.total) * 100)}% conversion` : "0%"}
              </div>
            </div>

            <div className="bg-white p-3 sm:p-4 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-[11px] sm:text-xs text-teal-700 font-medium">
                <span className="truncate">Auto-Cron</span>
                <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-600 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-teal-700 mt-1.5">{userStats.automated}</div>
              <div className="text-[10.5px] sm:text-[11px] text-slate-400 mt-0.5 truncate">Auto-posting active</div>
            </div>

            <button
              onClick={() => setStatusFilter(statusFilter === "errors" ? "all" : "errors")}
              className={`text-left p-3 sm:p-4 rounded-xl border shadow-xs transition ${
                statusFilter === "errors"
                  ? "bg-rose-50 border-rose-300 ring-1 ring-rose-400/40"
                  : "bg-white border-slate-200 hover:border-rose-300"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] sm:text-xs text-rose-600 font-medium">
                <span className="truncate">With Errors</span>
                <ShieldAlert className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-500 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-rose-600 mt-1.5">{userStats.withErrors}</div>
              <div className="text-[10.5px] sm:text-[11px] text-slate-500 mt-0.5 truncate">Tap to filter errors</div>
            </button>

            <div className="bg-white p-3 sm:p-4 rounded-xl border border-slate-200 shadow-xs col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-600 font-medium">
                <span className="truncate">Suspended</span>
                <Ban className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-slate-800 mt-1.5">{userStats.suspended}</div>
              <div className="text-[10.5px] sm:text-[11px] text-slate-400 mt-0.5 truncate">Access blocked</div>
            </div>
          </div>

          {/* Search, Filter & Sort Controls */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <Input
                  type="text"
                  placeholder="Search by name, email, site domain, or error..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <select
                  value={tierFilter}
                  onChange={(e) => setTierFilter(e.target.value)}
                  className="w-full h-9 px-3 text-xs border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="all">All Tiers</option>
                  <option value="free">Free (3/mo)</option>
                  <option value="starter">Starter (30/mo)</option>
                  <option value="pro">Pro (100/mo)</option>
                  <option value="agency">Agency (300/mo)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full h-9 px-3 text-xs border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active Only</option>
                  <option value="errors">Has Errors</option>
                  <option value="expired">Expired Plan</option>
                  <option value="suspended">Suspended Accounts</option>
                  <option value="admin">Platform Admins</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full h-9 px-3 text-xs border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="newest">Sort: Newest Joined First</option>
                  <option value="oldest">Sort: Oldest Joined First</option>
                  <option value="errors">Sort: Most Errors First</option>
                  <option value="quota">Sort: Most Articles Used</option>
                  <option value="name">Sort: Name (A to Z)</option>
                </select>
              </div>
            </div>

            {(searchQuery || tierFilter !== "all" || statusFilter !== "all") && (
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
                <span>
                  Showing <strong>{filteredUsers.length}</strong> of {users.length} users
                </span>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setTierFilter("all");
                    setStatusFilter("all");
                  }}
                  className="text-emerald-700 hover:text-emerald-900 font-semibold"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Main Users Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/75">
                  <TableHead className="font-bold text-slate-700 text-xs">Tenant / Contact</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs">Signup Date</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs">Plan &amp; Quota</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs">Connected Sites &amp; Health</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs">Status</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs text-right pr-6">Admin Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingUsers ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <RefreshCw className="w-5 h-5 animate-spin text-emerald-600" />
                        <span className="text-xs font-medium">Loading platform tenants...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center space-y-1">
                        <Users className="w-6 h-6 text-slate-300" />
                        <span className="text-sm font-semibold text-slate-700">No matching tenants found</span>
                        <span className="text-xs text-slate-400">Try adjusting your search terms or filters</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((u) => {
                    const siteDomain = getDomainFromUrl(u.wp_base_url);
                    const isCurrentAdmin = currentAdmin && currentAdmin.id === u.id;
                    const quota = u.monthly_quota || 3;
                    const used = u.used_this_month || 0;
                    const percent = Math.min(100, Math.round((used / quota) * 100));
                    const isExpired = u.subscription_status === "expired";
                    const initial = (u.full_name || u.email || "U").charAt(0).toUpperCase();
                    const hasErrors = Boolean(u.latest_error);
                    const sitesCount = u.sites?.length || (siteDomain ? 1 : 0);

                    return (
                      <TableRow key={u.id} className="hover:bg-slate-50/80 transition text-xs">
                        {/* User / Identity */}
                        <TableCell className="py-3.5">
                          <div className="flex items-center space-x-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
                              {initial}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center space-x-1.5 flex-wrap">
                                <button
                                  onClick={() => openUserDetails(u.id, "sites")}
                                  className="font-bold text-slate-900 hover:text-emerald-700 text-xs truncate max-w-[155px] text-left"
                                >
                                  {u.full_name || "—"}
                                </button>
                                {u.role === "admin" && (
                                  <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                    <Shield className="w-2.5 h-2.5 mr-0.5 fill-amber-700" />
                                    Admin
                                  </span>
                                )}
                                {isCurrentAdmin && (
                                  <span className="text-[10px] text-emerald-700 font-semibold">(You)</span>
                                )}
                              </div>
                              <div className="flex items-center space-x-1 text-slate-500 text-[11px] mt-0.5">
                                <span className="truncate max-w-[180px]">{u.email}</span>
                                <button
                                  onClick={() => copyToClipboard(u.email, u.id)}
                                  className="text-slate-400 hover:text-emerald-600 p-0.5 rounded transition"
                                  title="Copy email"
                                >
                                  {copiedId === u.id ? (
                                    <Check className="w-3 h-3 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              </div>
                              {u.whatsapp_number && (
                                <a
                                  href={`https://wa.me/${u.whatsapp_number.replace(/[^0-9]/g, "")}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 hover:text-emerald-900 hover:underline mt-0.5"
                                  title="Message user on WhatsApp"
                                >
                                  <Phone className="w-2.5 h-2.5 shrink-0" />
                                  <span>{u.whatsapp_number}</span>
                                </a>
                              )}
                            </div>
                          </div>
                        </TableCell>

                        {/* Signup Date */}
                        <TableCell className="py-3.5 whitespace-nowrap">
                          <div className="flex items-center space-x-1.5 text-slate-800 font-medium">
                            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{formatFullDate(u.created_at)}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-medium ml-5 mt-0.5">
                            {formatRelativeTime(u.created_at)}
                          </div>
                        </TableCell>

                        {/* Plan & Quota Combined */}
                        <TableCell className="py-3.5 min-w-[155px]">
                          <div className="flex items-center justify-between gap-1.5 mb-1.5">
                            <div className="flex items-center gap-1">
                              <Badge
                                variant={
                                  u.subscription_tier === "agency"
                                    ? "default"
                                    : u.subscription_tier === "pro"
                                    ? "info"
                                    : u.subscription_tier === "starter"
                                    ? "secondary"
                                    : "outline"
                                }
                                className="capitalize text-[10px] font-bold"
                              >
                                {u.subscription_tier || "free"}
                              </Badge>
                              {isExpired && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 font-bold">
                                  Expired
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-[11px] font-bold text-slate-700">
                              {used}/{quota}
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                percent >= 100
                                  ? "bg-rose-500"
                                  : percent >= 80
                                  ? "bg-amber-500"
                                  : "bg-emerald-500"
                              }`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
                            <span>{Math.max(0, quota - used)} left</span>
                            {u.quota_resets_at && (
                              <span>
                                {isExpired ? "Exp " : "Ren "}
                                {new Date(u.quota_resets_at).toLocaleDateString([], { month: "short", day: "numeric" })}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        {/* Connected Sites & Error Health */}
                        <TableCell className="py-3.5 max-w-[260px]">
                          <div className="space-y-1">
                            {siteDomain ? (
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <a
                                  href={u.wp_base_url?.startsWith("http") ? u.wp_base_url : `https://${u.wp_base_url}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center space-x-1 font-semibold text-emerald-700 hover:text-emerald-900 text-xs"
                                >
                                  <Globe className="w-3 h-3 shrink-0" />
                                  <span className="truncate max-w-[140px]">{siteDomain}</span>
                                  <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                </a>
                                {sitesCount > 1 && (
                                  <button
                                    onClick={() => openUserDetails(u.id, "sites")}
                                    className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 hover:bg-emerald-100 hover:text-emerald-800 transition"
                                  >
                                    +{sitesCount - 1} more
                                  </button>
                                )}
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400 italic">No WP Site connected</span>
                            )}

                            <div className="flex items-center gap-1.5 flex-wrap">
                              {u.is_automation_enabled ? (
                                <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                  Cron: {u.daily_quota || 1}/day
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-400">Cron: Paused</span>
                              )}
                              <span className="text-[10px] text-slate-500 font-mono">
                                • {u.published_keywords || 0}/{u.total_keywords || 0} posts
                              </span>
                            </div>

                            {hasErrors && (
                              <button
                                onClick={() => openUserDetails(u.id, "errors")}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-semibold hover:bg-rose-100 transition max-w-full"
                                title={u.latest_error || "Click to inspect connection & run errors"}
                              >
                                <AlertTriangle className="w-3 h-3 shrink-0" />
                                <span className="truncate max-w-[200px]">
                                  {classifyError(u.latest_error).label}
                                  {(u.failed_keywords || 0) > 0 ? ` (${u.failed_keywords} failed)` : ""}
                                </span>
                              </button>
                            )}
                          </div>
                        </TableCell>

                        {/* Status */}
                        <TableCell className="py-3.5 whitespace-nowrap">
                          {u.is_suspended ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-300">
                              <Ban className="w-3 h-3 mr-1" />
                              Suspended
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Active
                            </span>
                          )}
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="py-3.5 text-right whitespace-nowrap pr-4">
                          <div className="inline-flex items-center space-x-1">
                            {/* Inspect Full Details */}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openUserDetails(u.id, "sites")}
                              className="text-xs h-7 px-2.5 text-emerald-700 border-emerald-200 hover:bg-emerald-50 font-semibold"
                              title="Inspect connected sites, connection errors, keywords & billing"
                            >
                              <Eye className="w-3 h-3 mr-1" />
                              <span>Details</span>
                            </Button>

                            {/* Edit Plan */}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditModal(u)}
                              className="text-xs h-7 px-2 text-slate-700 hover:text-emerald-700 hover:border-emerald-300"
                              title="Change subscription tier & add quota"
                            >
                              <Edit className="w-3 h-3 mr-1" />
                              <span>Plan</span>
                            </Button>

                            {/* Suspend / Reactivate */}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleToggleSuspend(u)}
                              disabled={Boolean(isCurrentAdmin)}
                              className={`text-xs h-7 px-2 ${
                                u.is_suspended
                                  ? "text-emerald-700 hover:bg-emerald-50 border-emerald-300"
                                  : "text-amber-700 hover:bg-amber-50 border-amber-200"
                              }`}
                              title={u.is_suspended ? "Reactivate user account" : "Suspend user account"}
                            >
                              {u.is_suspended ? <CheckCircle className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
                            </Button>

                            {/* Delete User */}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openDeleteModal(u)}
                              disabled={Boolean(isCurrentAdmin)}
                              className="text-xs h-7 px-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700 border-rose-200 disabled:opacity-40"
                              title={isCurrentAdmin ? "You cannot delete your own account" : "Permanently delete user"}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 2: CONNECTED SITES & CONNECTION ERROR DIAGNOSTICS            */}
      {/* ================================================================= */}
      {activeView === "sites" && (
        <div className="space-y-5">
          {/* Site Health KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
            <button
              onClick={() => setSiteHealthFilter("all")}
              className={`text-left p-3 sm:p-4 rounded-xl border shadow-xs transition ${
                siteHealthFilter === "all" ? "bg-slate-50 border-slate-400" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-500 font-medium">
                <span className="truncate">Total Sites</span>
                <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1.5">{siteStats.total}</div>
              <div className="text-[10.5px] sm:text-[11px] text-slate-400 mt-0.5 truncate">All tenant projects</div>
            </button>

            <button
              onClick={() => setSiteHealthFilter("healthy")}
              className={`text-left p-3 sm:p-4 rounded-xl border shadow-xs transition ${
                siteHealthFilter === "healthy" ? "bg-emerald-50 border-emerald-400" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] sm:text-xs text-emerald-700 font-medium">
                <span className="truncate">Ready Sites</span>
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-emerald-700 mt-1.5">{siteStats.configured}</div>
              <div className="text-[10.5px] sm:text-[11px] text-slate-400 mt-0.5 truncate">URL, user &amp; pass set</div>
            </button>

            <button
              onClick={() => setSiteHealthFilter("automated")}
              className={`text-left p-3 sm:p-4 rounded-xl border shadow-xs transition ${
                siteHealthFilter === "automated" ? "bg-teal-50 border-teal-400" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] sm:text-xs text-teal-700 font-medium">
                <span className="truncate">Cron Active</span>
                <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-600 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-teal-700 mt-1.5">{siteStats.automated}</div>
              <div className="text-[10.5px] sm:text-[11px] text-slate-400 mt-0.5 truncate">Auto-publishing</div>
            </button>

            <button
              onClick={() => setSiteHealthFilter("errors")}
              className={`text-left p-3 sm:p-4 rounded-xl border shadow-xs transition ${
                siteHealthFilter === "errors" ? "bg-rose-50 border-rose-400" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] sm:text-xs text-rose-600 font-medium">
                <span className="truncate">Run Errors</span>
                <ShieldAlert className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-500 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-rose-600 mt-1.5">{siteStats.withErrors}</div>
              <div className="text-[10.5px] sm:text-[11px] text-slate-500 mt-0.5 truncate">401, 403, failures</div>
            </button>

            <button
              onClick={() => setSiteHealthFilter("incomplete")}
              className={`text-left p-3 sm:p-4 rounded-xl border shadow-xs transition col-span-2 lg:col-span-1 ${
                siteHealthFilter === "incomplete" ? "bg-amber-50 border-amber-400" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] sm:text-xs text-amber-700 font-medium">
                <span className="truncate">Incomplete Setup</span>
                <WifiOff className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-amber-700 mt-1.5">{siteStats.incomplete}</div>
              <div className="text-[10.5px] sm:text-[11px] text-slate-400 mt-0.5 truncate">Missing credentials</div>
            </button>
          </div>

          {/* Search & Batch Live Connection Test Bar */}
          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <Input
                type="text"
                placeholder="Search site name, domain, WP user, owner email, or error..."
                value={siteSearch}
                onChange={(e) => setSiteSearch(e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
              <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                {[
                  { id: "all", label: "All Sites" },
                  { id: "errors", label: "With Errors" },
                  { id: "incomplete", label: "Incomplete" },
                  { id: "automated", label: "Cron Active" },
                  { id: "healthy", label: "Healthy" },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setSiteHealthFilter(f.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                      siteHealthFilter === f.id
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <Button
                onClick={handleTestAllConfiguredSites}
                disabled={testingAllSites || loadingSites}
                className="w-full sm:w-auto justify-center h-9 text-xs bg-slate-900 hover:bg-slate-800 text-white font-semibold"
              >
                {testingAllSites ? (
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                ) : (
                  <Wifi className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                )}
                <span>{testingAllSites ? "Testing Sites..." : "Test All Live Connections"}</span>
              </Button>
            </div>
          </div>

          {/* Connected Sites List */}
          {loadingSites ? (
            <div className="bg-white rounded-2xl border border-slate-200 py-14 text-center text-slate-400">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-600 mx-auto mb-2" />
              <span className="text-xs font-medium">Loading connected WordPress sites &amp; error diagnostics...</span>
            </div>
          ) : filteredSites.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 py-14 text-center text-slate-400">
              <Globe className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <div className="text-sm font-bold text-slate-700">No sites match your filter</div>
              <div className="text-xs mt-1">Try switching the health filter or clearing your search query.</div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredSites.map((site) => {
                const domain = getDomainFromUrl(site.wp_base_url);
                const liveTest = siteTestResults[site.id];
                const isTesting = testingSiteId === site.id;
                const health = evaluateSiteHealth(site, liveTest);
                const hasErrors = health.hasActiveErrors;
                const errMeta = classifyError(health.primaryErrorMessage);
                const showAllErrors = Boolean(expandedSiteErrors[site.id]);
                const showResolvedLogs = Boolean(expandedResolvedLogs[site.id]);

                return (
                  <div
                    key={site.id}
                    className={`bg-white rounded-2xl border shadow-xs p-5 space-y-4 transition ${
                      hasErrors
                        ? "border-rose-200/90"
                        : health.isVerifiedHealthy
                        ? "border-emerald-200/90"
                        : "border-slate-200"
                    }`}
                  >
                    {/* Top Row: Site Identity + Owner + Quick Actions */}
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center flex-wrap gap-2">
                          <h3 className="text-base font-extrabold text-slate-900">{site.name}</h3>
                          {site.is_default && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                              Default Site
                            </span>
                          )}
                          {site.is_automation_enabled ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                              Cron Active · {site.daily_quota}/day
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                              Cron Paused
                            </span>
                          )}
                          {!site.is_wp_configured && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                              Missing WP Credentials
                            </span>
                          )}
                          {health.isVerifiedHealthy ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              Connection Verified
                            </span>
                          ) : hasErrors ? (
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${errMeta.badgeClass}`}>
                              {errMeta.label}
                            </span>
                          ) : site.is_wp_configured && site.latest_success_at ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              Healthy · Last post {formatRelativeTime(site.latest_success_at)}
                            </span>
                          ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                          {domain ? (
                            <a
                              href={site.wp_base_url.startsWith("http") ? site.wp_base_url : `https://${site.wp_base_url}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                            >
                              <Globe className="w-3.5 h-3.5" />
                              <span>{site.wp_base_url}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-rose-600 font-medium flex items-center gap-1">
                              <WifiOff className="w-3.5 h-3.5" /> No WordPress URL configured
                            </span>
                          )}

                          <span className="text-slate-300">•</span>

                          <button
                            onClick={() => openUserDetails(site.user_id, "sites")}
                            className="inline-flex items-center gap-1.5 text-slate-700 hover:text-emerald-700 font-medium"
                          >
                            <span>Owner: <strong>{site.user_full_name}</strong> ({site.user_email})</span>
                            <Badge variant="outline" className="text-[9px] capitalize px-1.5 py-0">
                              {site.user_tier}
                            </Badge>
                          </button>
                        </div>
                      </div>

                      {/* Site Actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Button
                          size="sm"
                          disabled={isTesting}
                          onClick={() => handleTestSiteConnection(site)}
                          className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                        >
                          {isTesting ? (
                            <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                          ) : (
                            <Wifi className="w-3.5 h-3.5 mr-1.5" />
                          )}
                          <span>{isTesting ? "Testing..." : "Test Connection"}</span>
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          disabled={togglingCronId === site.id}
                          onClick={() => handleToggleSiteCron(site)}
                          className={`h-8 text-xs ${
                            site.is_automation_enabled
                              ? "text-amber-700 border-amber-200 hover:bg-amber-50"
                              : "text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                          }`}
                        >
                          {site.is_automation_enabled ? (
                            <>
                              <Pause className="w-3.5 h-3.5 mr-1" />
                              <span>Pause Cron</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 mr-1" />
                              <span>Enable Cron</span>
                            </>
                          )}
                        </Button>

                        <Link href={`/admin/keywords?userId=${encodeURIComponent(site.user_id)}&projectId=${encodeURIComponent(site.id)}`}>
                          <Button size="sm" variant="outline" className="h-8 text-xs text-slate-700">
                            <CalendarClock className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                            <span>Keywords ({site.total_keywords})</span>
                          </Button>
                        </Link>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openUserDetails(site.user_id, "errors")}
                          className="h-8 text-xs text-slate-700"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" />
                          <span>Owner Details</span>
                        </Button>
                      </div>
                    </div>

                    {/* Credentials, Schedule & Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                        <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                          <KeyRound className="w-3 h-3" /> WP Credentials
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${site.has_wp_url ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-700"}`}>
                            URL {site.has_wp_url ? "✓" : "✗"}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${site.has_wp_user ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-700"}`}>
                            User: {site.wp_api_user || "Missing"}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${site.has_wp_password ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-700"}`}>
                            App Pass {site.has_wp_password ? "✓" : "Missing"}
                          </span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                        <div className="text-[10px] font-bold uppercase text-slate-400">AI &amp; Publishing</div>
                        <div className="font-semibold text-slate-800 capitalize">
                          {site.ai_provider} ({site.has_custom_ai_key ? "Custom API Key" : "Platform Key"})
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Posture: <strong>{site.publish_posture === "auto_publish" ? "Auto Publish" : "Always Draft"}</strong>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                        <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Cron Schedule
                        </div>
                        <div className="font-mono text-[11px] text-slate-800 font-semibold">
                          {site.cron_schedule} ({site.cron_timezone})
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {site.next_run_at
                            ? `Next: ${formatFullDate(site.next_run_at)}`
                            : site.last_run_at
                            ? `Last: ${formatRelativeTime(site.last_run_at)}`
                            : "No runs recorded"}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                        <div className="text-[10px] font-bold uppercase text-slate-400">Queue &amp; Publishing</div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                          <span className="text-emerald-700">{site.published_keywords} Live</span>
                          <span className="text-sky-700">{site.drafted_keywords} Draft</span>
                          <span className="text-slate-700">{site.planned_keywords} Queued</span>
                          {site.failed_keywords > 0 ? (
                            <Link
                              href={`/admin/keywords?userId=${encodeURIComponent(site.user_id)}&projectId=${encodeURIComponent(site.id)}&status=failed`}
                              className="text-rose-600 font-bold hover:underline"
                              title="Click to inspect or retry failed keywords"
                            >
                              {site.failed_keywords} Failed
                            </Link>
                          ) : (
                            <span className="text-slate-400">0 Failed</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {site.total_runs_count} total runs ({site.failed_runs_count} failed)
                        </div>
                      </div>
                    </div>

                    {/* Live WP Connection Test Result Banner */}
                    {liveTest && (
                      <div
                        className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                          liveTest.ok
                            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                            : "bg-rose-50 border-rose-200 text-rose-900"
                        }`}
                      >
                        {liveTest.ok ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-0.5 flex-1">
                          <div className="font-bold flex items-center justify-between gap-2">
                            <span>
                              Live Connection Test: {liveTest.ok ? "HEALTHY (HTTP 200)" : `FAILED (${liveTest.status || "Network"})`}
                            </span>
                            <span className="text-[10px] font-mono opacity-75">
                              {liveTest.latencyMs}ms · tested just now
                            </span>
                          </div>
                          <div className="leading-relaxed">
                            {liveTest.ok ? liveTest.message : liveTest.error}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Active Unresolved Errors Panel */}
                    {health.activeErrors.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-rose-50/80 border border-rose-200 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-rose-800">
                            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>
                              Active Connection &amp; Publishing Errors ({health.activeErrors.length})
                            </span>
                          </div>
                          {health.activeErrors.length > 1 && (
                            <button
                              onClick={() =>
                                setExpandedSiteErrors((prev) => ({ ...prev, [site.id]: !prev[site.id] }))
                              }
                              className="text-[11px] font-semibold text-rose-700 hover:underline flex items-center gap-1"
                            >
                              {showAllErrors ? (
                                <>
                                  <span>Show Latest Only</span>
                                  <ChevronUp className="w-3.5 h-3.5" />
                                </>
                              ) : (
                                <>
                                  <span>View All {health.activeErrors.length} Errors</span>
                                  <ChevronDown className="w-3.5 h-3.5" />
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        <div className="space-y-2">
                          {(showAllErrors ? health.activeErrors : health.activeErrors.slice(0, 1)).map((err, idx) => (
                            <div
                              key={idx}
                              className="bg-white/90 border border-rose-200/80 rounded-lg p-2.5 text-xs space-y-1"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-slate-900">
                                  {err.keyword || "Scheduled Run"}
                                </span>
                                <span className="text-[10px] font-mono text-slate-400">
                                  {formatFullDate(err.timestamp)} ({formatRelativeTime(err.timestamp)})
                                </span>
                              </div>
                              <div className="text-rose-800 font-mono text-[11px] whitespace-pre-wrap break-words">
                                {err.message}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Resolved / Past Historical Error Logs (Quietly collapsed by default) */}
                    {health.resolvedErrors.length > 0 && (
                      <div className="pt-1">
                        <button
                          onClick={() =>
                            setExpandedResolvedLogs((prev) => ({ ...prev, [site.id]: !prev[site.id] }))
                          }
                          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-800 transition"
                        >
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {showResolvedLogs ? "Hide" : "View"} {health.resolvedErrors.length} resolved past log
                            {health.resolvedErrors.length > 1 ? "s" : ""} (historical)
                          </span>
                          {showResolvedLogs ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {showResolvedLogs && (
                          <div className="mt-2 space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                            {health.resolvedErrors.map((err, idx) => (
                              <div
                                key={idx}
                                className="bg-white border border-slate-200/80 rounded-lg p-2.5 text-xs space-y-1 opacity-85"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      Resolved
                                    </span>
                                    <span>{err.keyword || "Scheduled Run"}</span>
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-400">
                                    {formatFullDate(err.timestamp)} ({formatRelativeTime(err.timestamp)})
                                  </span>
                                </div>
                                <div className="text-slate-500 font-mono text-[11px] whitespace-pre-wrap break-words">
                                  {err.message}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 1: COMPREHENSIVE USER & SITES FULL DETAILS INSPECTOR        */}
      {/* ================================================================= */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen} maxWidthClass="max-w-4xl">
        <DialogContent onClose={() => setIsDetailsOpen(false)}>
          {detailsLoading || !userDetails ? (
            <div className="py-16 text-center text-slate-400">
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-600 mx-auto mb-2" />
              <span className="text-xs font-medium">Loading full tenant profile, sites &amp; error diagnostics...</span>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Inspector Header */}
              <DialogHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-6">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 text-white font-bold text-base flex items-center justify-center shadow">
                      {(userDetails.profile.full_name || userDetails.profile.email || "U").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <DialogTitle className="flex items-center gap-2 flex-wrap">
                        <span>{userDetails.profile.full_name || "Tenant"}</span>
                        <Badge variant="outline" className="capitalize text-[10px]">
                          {userDetails.profile.subscription_tier}
                        </Badge>
                        {userDetails.profile.is_suspended && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                            Suspended
                          </span>
                        )}
                      </DialogTitle>
                      <DialogDescription className="font-mono mt-0.5 flex flex-wrap items-center gap-x-2">
                        <span>{userDetails.profile.email}</span>
                        {userDetails.profile.whatsapp_number && (
                          <>
                            <span>·</span>
                            <a
                              href={`https://wa.me/${userDetails.profile.whatsapp_number.replace(/[^0-9]/g, "")}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-emerald-700 font-semibold hover:underline inline-flex items-center gap-1"
                            >
                              <Phone className="w-3 h-3" />
                              <span>{userDetails.profile.whatsapp_number}</span>
                            </a>
                          </>
                        )}
                        <span>· Joined {formatFullDate(userDetails.profile.created_at)}</span>
                      </DialogDescription>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link href={`/admin/keywords?userId=${encodeURIComponent(userDetails.profile.id)}`}>
                      <Button size="sm" className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white">
                        <CalendarClock className="w-3.5 h-3.5 mr-1.5" />
                        <span>Manage Keywords</span>
                      </Button>
                    </Link>
                  </div>
                </div>
              </DialogHeader>

              {/* Sub-Navigation Tabs inside Details Modal */}
              <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2 overflow-x-auto">
                {[
                  { id: "sites", label: `Connected Sites (${userDetails.sites.length})`, icon: Globe },
                  {
                    id: "errors",
                    label: `Runs & Errors (${userDetails.recentRuns.filter((r) => r.status === "failed").length} failed)`,
                    icon: ShieldAlert,
                  },
                  { id: "keywords", label: `Keywords (${userDetails.recentKeywords.length})`, icon: CalendarClock },
                  { id: "profile", label: "Profile & Billing", icon: CreditCard },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setDetailsTab(tab.id as any)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                        detailsTab === tab.id
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* TAB A: CONNECTED SITES & LIVE CONNECTION TEST */}
              {detailsTab === "sites" && (
                <div className="space-y-3 max-h-[58vh] overflow-y-auto pr-1">
                  {userDetails.sites.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                      This user has not configured any WordPress sites yet.
                    </div>
                  ) : (
                    userDetails.sites.map((site) => {
                      const liveTest = siteTestResults[site.id];
                      const isTesting = testingSiteId === site.id;
                      return (
                        <div key={site.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-sm text-slate-900">{site.name}</span>
                                {site.is_default && (
                                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 text-slate-700 font-semibold">
                                    Default
                                  </span>
                                )}
                                <span
                                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                    site.is_automation_enabled
                                      ? "bg-emerald-100 text-emerald-800"
                                      : "bg-slate-200 text-slate-600"
                                  }`}
                                >
                                  {site.is_automation_enabled ? `Cron Active (${site.daily_quota}/day)` : "Cron Paused"}
                                </span>
                              </div>
                              <div className="text-xs text-slate-600">
                                {site.wp_base_url ? (
                                  <a
                                    href={site.wp_base_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-emerald-700 font-semibold hover:underline inline-flex items-center gap-1"
                                  >
                                    {site.wp_base_url}
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                ) : (
                                  <span className="text-rose-600 font-medium">No WordPress URL saved</span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <Button
                                size="sm"
                                disabled={isTesting}
                                onClick={() => handleTestSiteConnection(site)}
                                className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                              >
                                {isTesting ? (
                                  <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                                ) : (
                                  <Wifi className="w-3 h-3 mr-1" />
                                )}
                                <span>Test WP</span>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={togglingCronId === site.id}
                                onClick={() => handleToggleSiteCron(site)}
                                className="h-7 text-xs"
                              >
                                {site.is_automation_enabled ? "Pause Cron" : "Enable Cron"}
                              </Button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                            <div className="bg-white p-2.5 rounded-lg border border-slate-200/80">
                              <div className="text-slate-400 text-[10px] uppercase font-bold">WP User &amp; Pass</div>
                              <div className="font-semibold text-slate-800 truncate">{site.wp_api_user || "Missing"}</div>
                              <div className={site.has_wp_password ? "text-emerald-600 font-semibold" : "text-rose-600 font-semibold"}>
                                {site.has_wp_password ? "App Password Set ✓" : "App Password Missing ✗"}
                              </div>
                            </div>
                            <div className="bg-white p-2.5 rounded-lg border border-slate-200/80">
                              <div className="text-slate-400 text-[10px] uppercase font-bold">AI &amp; Posture</div>
                              <div className="font-semibold text-slate-800 capitalize">{site.ai_provider}</div>
                              <div className="text-slate-500">{site.publish_posture}</div>
                            </div>
                            <div className="bg-white p-2.5 rounded-lg border border-slate-200/80">
                              <div className="text-slate-400 text-[10px] uppercase font-bold">Cron Schedule</div>
                              <div className="font-mono font-semibold text-slate-800">{site.cron_schedule}</div>
                              <div className="text-slate-500 truncate">{site.cron_timezone}</div>
                            </div>
                            <div className="bg-white p-2.5 rounded-lg border border-slate-200/80">
                              <div className="text-slate-400 text-[10px] uppercase font-bold">Keywords</div>
                              <div className="font-semibold text-slate-800">
                                {site.published_keywords} Live · {site.planned_keywords} Queued
                              </div>
                              <div className={site.failed_keywords > 0 ? "text-rose-600 font-bold" : "text-slate-400"}>
                                {site.failed_keywords} Failed
                              </div>
                            </div>
                          </div>

                          {liveTest && (
                            <div
                              className={`p-2.5 rounded-lg border text-xs ${
                                liveTest.ok
                                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                  : "bg-rose-50 border-rose-200 text-rose-800"
                              }`}
                            >
                              <strong>Live Test ({liveTest.latencyMs}ms):</strong>{" "}
                              {liveTest.ok ? liveTest.message : liveTest.error}
                            </div>
                          )}

                          {site.latest_error && !(liveTest?.ok && isConnectionErrorText(site.latest_error)) && (
                            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
                              <div className="font-bold flex items-center justify-between">
                                <span>Latest Site Error ({site.latest_error_keyword || "Run"})</span>
                                <span className="text-[10px] font-mono text-rose-600">
                                  {formatRelativeTime(site.latest_error_at)}
                                </span>
                              </div>
                              <div className="font-mono text-[11px] whitespace-pre-wrap break-words">
                                {site.latest_error}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* TAB B: CONNECTION & PIPELINE RUN ERRORS */}
              {detailsTab === "errors" && (
                <div className="space-y-3 max-h-[58vh] overflow-y-auto pr-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">
                      Recent Pipeline Executions &amp; Connection Logs
                    </span>
                    <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={runsErrorsOnly}
                        onChange={(e) => setRunsErrorsOnly(e.target.checked)}
                        className="rounded border-slate-300 text-emerald-600"
                      />
                      <span>Errors Only</span>
                    </label>
                  </div>

                  {userDetails.recentRuns.filter((r) => !runsErrorsOnly || r.status === "failed" || r.status === "cost_blocked").length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                      No matching pipeline runs recorded for this user.
                    </div>
                  ) : (
                    userDetails.recentRuns
                      .filter((r) => !runsErrorsOnly || r.status === "failed" || r.status === "cost_blocked")
                      .map((run) => {
                        const isFailed = run.status === "failed" || run.status === "cost_blocked";
                        return (
                          <div
                            key={run.id}
                            className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                              isFailed ? "bg-rose-50/70 border-rose-200" : "bg-white border-slate-200"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    isFailed
                                      ? "bg-rose-100 text-rose-700"
                                      : "bg-emerald-100 text-emerald-800"
                                  }`}
                                >
                                  {run.status}
                                </span>
                                <span className="font-bold text-slate-900">{run.keyword_text}</span>
                              </div>
                              <div className="text-[11px] font-mono text-slate-500">
                                {run.duration_seconds}s · {formatFullDate(run.created_at)}
                              </div>
                            </div>

                            {run.fail_reasons && (
                              <div className="p-2.5 rounded-lg bg-white border border-rose-200 text-rose-800 font-mono text-[11px] whitespace-pre-wrap break-words">
                                {run.fail_reasons}
                              </div>
                            )}

                            {run.wp_post_url && (
                              <a
                                href={run.wp_post_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-emerald-700 font-semibold hover:underline text-[11px]"
                              >
                                <span>View WP Post #{run.wp_post_id}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        );
                      })
                  )}
                </div>
              )}

              {/* TAB C: USER KEYWORDS SNAPSHOT */}
              {detailsTab === "keywords" && (
                <div className="space-y-3 max-h-[58vh] overflow-y-auto pr-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Showing up to 100 keywords for this user.
                    </span>
                    <Link
                      href={`/admin/keywords?userId=${encodeURIComponent(userDetails.profile.id)}`}
                      className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
                    >
                      <span>Open Full Keyword Manager →</span>
                    </Link>
                  </div>

                  {userDetails.recentKeywords.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                      No keywords added by this user yet.
                    </div>
                  ) : (
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-slate-50">
                            <TableHead className="text-xs font-bold">Keyword</TableHead>
                            <TableHead className="text-xs font-bold">Status</TableHead>
                            <TableHead className="text-xs font-bold">Category / Cluster</TableHead>
                            <TableHead className="text-xs font-bold">Link / Error</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {userDetails.recentKeywords.map((kw) => (
                            <TableRow key={kw.id} className="text-xs">
                              <TableCell className="font-semibold text-slate-900 max-w-[260px]">
                                <div className="truncate" title={kw.keyword}>{kw.keyword}</div>
                              </TableCell>
                              <TableCell>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                                    kw.status === "published"
                                      ? "bg-emerald-100 text-emerald-800"
                                      : kw.status === "failed"
                                      ? "bg-rose-100 text-rose-700"
                                      : kw.status === "planned"
                                      ? "bg-slate-100 text-slate-700"
                                      : "bg-amber-100 text-amber-800"
                                  }`}
                                >
                                  {kw.status}
                                </span>
                              </TableCell>
                              <TableCell className="text-slate-600 text-[11px]">
                                {kw.canonical_category || kw.cluster || "—"}
                              </TableCell>
                              <TableCell className="max-w-[240px]">
                                {kw.published_url ? (
                                  <a
                                    href={kw.published_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-emerald-700 font-semibold hover:underline inline-flex items-center gap-1"
                                  >
                                    <span>Post #{kw.wp_post_id}</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                ) : kw.last_error ? (
                                  <span className="text-rose-600 text-[11px] truncate block" title={kw.last_error}>
                                    {kw.last_error}
                                  </span>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB D: PROFILE & BILLING HISTORY */}
              {detailsTab === "profile" && (
                <div className="space-y-4 max-h-[58vh] overflow-y-auto pr-1 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                      <div className="text-[10px] font-bold uppercase text-slate-400">Account ID</div>
                      <div className="font-mono text-[11px] text-slate-800 break-all">{userDetails.profile.id}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                      <div className="text-[10px] font-bold uppercase text-slate-400">Monthly Quota</div>
                      <div className="font-bold text-slate-900 text-sm">
                        {userDetails.profile.used_this_month} / {userDetails.profile.monthly_quota} articles
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Resets: {formatFullDate(userDetails.profile.quota_resets_at)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                      <div className="text-[10px] font-bold uppercase text-slate-400">Subscription</div>
                      <div className="font-bold text-slate-900 capitalize text-sm">
                        {userDetails.profile.subscription_tier} ({userDetails.profile.subscription_status})
                      </div>
                      <div className="text-[11px] text-slate-500">Role: {userDetails.profile.role}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Payment History</h4>
                    {userDetails.payments.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
                        No payment records for this user.
                      </div>
                    ) : (
                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-slate-50">
                              <TableHead className="text-xs font-bold">Date</TableHead>
                              <TableHead className="text-xs font-bold">Plan</TableHead>
                              <TableHead className="text-xs font-bold">Gateway</TableHead>
                              <TableHead className="text-xs font-bold">Amount</TableHead>
                              <TableHead className="text-xs font-bold">Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {userDetails.payments.map((p) => (
                              <TableRow key={p.id} className="text-xs">
                                <TableCell>{formatFullDate(p.created_at)}</TableCell>
                                <TableCell className="capitalize font-semibold">{p.tier_requested}</TableCell>
                                <TableCell className="uppercase font-mono text-[11px]">{p.gateway}</TableCell>
                                <TableCell className="font-bold">
                                  {p.currency} {p.amount}
                                </TableCell>
                                <TableCell>
                                  <Badge variant="outline" className="capitalize text-[10px]">
                                    {p.status}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ================================================================= */}
      {/* MODAL 2: Edit Tier & Bonus Quota                                  */}
      {/* ================================================================= */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent onClose={() => setIsEditOpen(false)}>
          <DialogHeader>
            <DialogTitle>Update Subscription Plan</DialogTitle>
            <DialogDescription>
              Modify tier and assign bonus article quotas for <strong>{selectedUser?.email}</strong>.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpdateTier} className="space-y-4 mt-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select Tier</label>
              <select
                value={editTier}
                onChange={(e) => setEditTier(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="free">Free (3 articles / mo · 1 Project)</option>
                <option value="starter">Starter (30 articles / mo · 1 Project)</option>
                <option value="pro">Pro Publisher (100 articles / mo · 5 Projects)</option>
                <option value="agency">Agency Scale (300 articles / mo · 25 Projects)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Additional Bonus Quota
              </label>
              <Input
                type="number"
                min={0}
                value={bonusQuota}
                onChange={(e) => setBonusQuota(parseInt(e.target.value) || 0)}
                placeholder="0"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Extra articles added immediately to current month quota.
              </span>
            </div>

            <div className="pt-2 flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                Save Plan Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ================================================================= */}
      {/* MODAL 3: Delete User Confirmation Dialog                          */}
      {/* ================================================================= */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent onClose={() => setIsDeleteOpen(false)}>
          <DialogHeader>
            <div className="flex items-center space-x-2.5 text-rose-600 mb-1">
              <div className="p-2 bg-rose-100 rounded-xl">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              </div>
              <DialogTitle className="text-rose-900">Permanently Delete User</DialogTitle>
            </div>
            <DialogDescription className="text-slate-600">
              Are you sure you want to permanently remove this user account?
            </DialogDescription>
          </DialogHeader>

          {userToDelete && (
            <div className="space-y-3.5 mt-2">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="font-bold text-slate-900 text-sm">{userToDelete.full_name || "—"}</div>
                <div className="text-slate-500 font-mono">{userToDelete.email}</div>
                <div className="text-[11px] text-slate-400 pt-1">
                  Registered: {formatFullDate(userToDelete.created_at)} • Plan: {userToDelete.subscription_tier}
                </div>
              </div>

              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 space-y-1">
                <div className="font-bold">Warning: This action is irreversible.</div>
                <ul className="list-disc list-inside space-y-0.5 text-[11px] text-rose-700">
                  <li>User login credentials and session tokens will be permanently revoked.</li>
                  <li>All WordPress connection credentials and site settings will be deleted.</li>
                  <li>All keywords queue entries, generation logs, and prompt templates will be deleted.</li>
                </ul>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDeleteOpen(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
                >
                  {isDeleting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                      <span>Permanently Delete User</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
