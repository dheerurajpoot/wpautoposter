"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  apiFetch,
  AdminKeywordRecord,
  AdminSiteTestResult,
} from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
  CalendarClock,
  Search,
  RefreshCw,
  Play,
  RotateCcw,
  Pause,
  Edit,
  Trash2,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Globe,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Plus,
  FileDown,
  Filter,
  Tag,
  Layers,
  Wifi,
  CheckSquare,
  Square,
  ShieldAlert,
  User,
  Sparkles,
  X,
} from "lucide-react";

interface AdminKeywordsApiResponse {
  items: AdminKeywordRecord[];
  total: number;
  stats: {
    total: number;
    planned: number;
    published: number;
    drafted: number;
    in_progress: number;
    failed: number;
    paused: number;
  };
  users: Array<{ id: string; email: string; full_name: string; subscription_tier: string }>;
  projects: Array<{ id: string; user_id: string; name: string; wp_base_url: string; is_automation_enabled: boolean }>;
}

interface AdminKeywordFormState {
  id?: string;
  user_id: string;
  project_id: string;
  keyword: string;
  canonical_category: string;
  suggested_tags: string;
  cluster: string;
  notes: string;
  content_type: string;
  blogpost_subtype: string;
  funnel_stage: string;
  class_hint: string;
  priority: number;
  status: string;
  clear_error: boolean;
}

const DEFAULT_FORM: AdminKeywordFormState = {
  user_id: "",
  project_id: "",
  keyword: "",
  canonical_category: "",
  suggested_tags: "",
  cluster: "",
  notes: "",
  content_type: "BlogPost",
  blogpost_subtype: "Guide",
  funnel_stage: "TOFU",
  class_hint: "B",
  priority: 1,
  status: "planned",
  clear_error: false,
};

function getDomain(url?: string): string {
  if (!url || !url.trim()) return "";
  try {
    const normalized = url.trim().replace(/^(https?:)\/{1,3}/i, "https://");
    const parsed = new URL(normalized.startsWith("http") ? normalized : `https://${normalized}`);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//i, "").replace(/\/.*$/, "").replace(/^www\./, "");
  }
}

function formatDateTime(raw?: string | null) {
  if (!raw) return null;
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return null;
    return {
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
    };
  } catch {
    return null;
  }
}

function escapeCsvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function AdminKeywordsTab() {
  const { showToast } = useToast();
  const searchParams = useSearchParams();

  const [items, setItems] = useState<AdminKeywordRecord[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    planned: 0,
    published: 0,
    drafted: 0,
    in_progress: 0,
    failed: 0,
    paused: 0,
  });
  const [users, setUsers] = useState<AdminKeywordsApiResponse["users"]>([]);
  const [projects, setProjects] = useState<AdminKeywordsApiResponse["projects"]>([]);
  const [loading, setLoading] = useState(true);

  // Filters (initialized from URL query params when linked from Users/Sites)
  const [userFilter, setUserFilter] = useState<string>(() => searchParams.get("userId") || "all");
  const [projectFilter, setProjectFilter] = useState<string>(() => searchParams.get("projectId") || "all");
  const [statusFilter, setStatusFilter] = useState<string>(() => searchParams.get("status") || "all");
  const [clusterFilter, setClusterFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Expanded rows & selections
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Running / testing states
  const [runningId, setRunningId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [testingSiteId, setTestingSiteId] = useState<string | null>(null);
  const [siteTestResults, setSiteTestResults] = useState<Record<string, AdminSiteTestResult>>({});

  // Add / Edit Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [savingForm, setSavingForm] = useState(false);
  const [formData, setFormData] = useState<AdminKeywordFormState>(DEFAULT_FORM);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (userFilter !== "all") params.append("userId", userFilter);
      if (projectFilter !== "all") params.append("projectId", projectFilter);
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (clusterFilter !== "all") params.append("cluster", clusterFilter);
      if (searchQuery.trim()) params.append("search", searchQuery.trim());
      params.append("limit", "1000");

      const data = await apiFetch<AdminKeywordsApiResponse>(`/api/admin/keywords?${params.toString()}`);
      setItems(data.items || []);
      if (data.stats) setStats(data.stats);
      if (data.users) setUsers(data.users);
      if (data.projects) setProjects(data.projects);
      setSelectedIds(new Set());
    } catch (err: any) {
      showToast(err.message || "Failed to load platform keywords", "error");
    } finally {
      setLoading(false);
    }
  }, [userFilter, projectFilter, statusFilter, clusterFilter, searchQuery, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Projects available in filter dropdown (scoped to selected user if one is picked)
  const visibleProjects = useMemo(() => {
    if (userFilter === "all") return projects;
    return projects.filter((p) => p.user_id === userFilter);
  }, [projects, userFilter]);

  // Projects available in Add modal for chosen user
  const formUserProjects = useMemo(() => {
    if (!formData.user_id) return [];
    return projects.filter((p) => p.user_id === formData.user_id);
  }, [projects, formData.user_id]);

  // Unique clusters from current items
  const clusters = useMemo(() => {
    const s = new Set<string>();
    items.forEach((k) => {
      if (k.cluster?.trim()) s.add(k.cluster.trim());
    });
    return Array.from(s).sort();
  }, [items]);

  const toggleExpand = (id: string) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allSelected = items.length > 0 && selectedIds.size === items.length;
  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map((i) => i.id)));
    }
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setIsEditing(false);
    const defaultUserId = userFilter !== "all" ? userFilter : users[0]?.id || "";
    const userProjs = projects.filter((p) => p.user_id === defaultUserId);
    setFormData({
      ...DEFAULT_FORM,
      user_id: defaultUserId,
      project_id: projectFilter !== "all" ? projectFilter : userProjs[0]?.id || "",
    });
    setIsFormOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (kw: AdminKeywordRecord) => {
    setIsEditing(true);
    setFormData({
      id: kw.id,
      user_id: kw.user_id,
      project_id: kw.project_id || "",
      keyword: kw.keyword || "",
      canonical_category: kw.canonical_category || "",
      suggested_tags: kw.suggested_tags || "",
      cluster: kw.cluster || "",
      notes: kw.notes || "",
      content_type: kw.content_type || "BlogPost",
      blogpost_subtype: kw.blogpost_subtype || "Guide",
      funnel_stage: kw.funnel_stage || "TOFU",
      class_hint: kw.class_hint || "B",
      priority: kw.priority || 1,
      status: kw.status || "planned",
      clear_error: false,
    });
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.keyword.trim()) {
      showToast("Keyword text is required", "error");
      return;
    }
    setSavingForm(true);
    try {
      if (isEditing && formData.id) {
        await apiFetch(`/api/admin/keywords/${formData.id}`, {
          method: "PUT",
          body: {
            keyword: formData.keyword.trim(),
            canonical_category: formData.canonical_category.trim() || null,
            suggested_tags: formData.suggested_tags.trim() || null,
            cluster: formData.cluster.trim(),
            notes: formData.notes.trim() || null,
            content_type: formData.content_type,
            blogpost_subtype: formData.blogpost_subtype,
            funnel_stage: formData.funnel_stage,
            class_hint: formData.class_hint,
            priority: Number(formData.priority) || 1,
            status: formData.status,
            clear_error: formData.clear_error,
          } as any,
        });
        showToast("Keyword updated successfully!", "success");
      } else {
        if (!formData.user_id) {
          showToast("Please select a target user", "error");
          setSavingForm(false);
          return;
        }
        await apiFetch("/api/admin/keywords", {
          method: "POST",
          body: {
            user_id: formData.user_id,
            project_id: formData.project_id || undefined,
            keyword: formData.keyword.trim(),
            canonical_category: formData.canonical_category.trim() || null,
            suggested_tags: formData.suggested_tags.trim() || null,
            cluster: formData.cluster.trim(),
            notes: formData.notes.trim() || null,
            content_type: formData.content_type,
            blogpost_subtype: formData.blogpost_subtype,
            funnel_stage: formData.funnel_stage,
            class_hint: formData.class_hint,
            priority: Number(formData.priority) || 1,
            status: formData.status || "planned",
          } as any,
        });
        showToast("Keyword added to tenant schedule!", "success");
      }
      setIsFormOpen(false);
      await loadData();
    } catch (err: any) {
      showToast(err.message || "Failed to save keyword", "error");
    } finally {
      setSavingForm(false);
    }
  };

  // Run Single Keyword Immediately as Admin
  const handleRunNow = async (kw: AdminKeywordRecord) => {
    if (!confirm(`Trigger immediate AI generation & WordPress publishing for "${kw.keyword}" on ${kw.project_name} (${kw.user_email})?`)) {
      return;
    }
    setRunningId(kw.id);
    showToast(`Running pipeline for "${kw.keyword}"...`, "info");
    try {
      const res = await apiFetch<any>(`/api/admin/keywords/${kw.id}/run`, {
        method: "POST",
      });
      if (res.ok) {
        showToast(`Published "${kw.keyword}" (${res.status}) in ${res.duration_seconds}s!`, "success");
      } else {
        showToast(res.error || "Run completed with errors", "error");
      }
      await loadData();
    } catch (err: any) {
      showToast(err.message || "Failed to execute keyword", "error");
      await loadData();
    } finally {
      setRunningId(null);
    }
  };

  // Quick Status Change (Reset to Planned / Pause)
  const handleQuickStatus = async (kw: AdminKeywordRecord, newStatus: "planned" | "paused") => {
    try {
      await apiFetch(`/api/admin/keywords/${kw.id}`, {
        method: "PUT",
        body: {
          status: newStatus,
          clear_error: newStatus === "planned",
        } as any,
      });
      showToast(
        newStatus === "planned"
          ? `"${kw.keyword}" reset to In Queue (Planned)`
          : `"${kw.keyword}" paused`,
        "success"
      );
      await loadData();
    } catch (err: any) {
      showToast(err.message || "Failed to update status", "error");
    }
  };

  // Delete Single Keyword
  const handleDelete = async (kw: AdminKeywordRecord) => {
    if (!confirm(`Permanently delete keyword "${kw.keyword}" (${kw.user_email})?`)) return;
    try {
      await apiFetch(`/api/admin/keywords/${kw.id}`, { method: "DELETE" });
      showToast("Keyword deleted", "success");
      await loadData();
    } catch (err: any) {
      showToast(err.message || "Failed to delete keyword", "error");
    }
  };

  // Bulk Action Handler
  const handleBulkAction = async (action: "reset_planned" | "pause" | "delete") => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;

    const label =
      action === "reset_planned"
        ? `reset ${ids.length} keyword(s) back to Planned (In Queue)`
        : action === "pause"
        ? `pause ${ids.length} keyword(s)`
        : `permanently delete ${ids.length} keyword(s)`;

    if (!confirm(`Are you sure you want to ${label}?`)) return;

    setBulkBusy(true);
    try {
      const res = await apiFetch<{ ok: boolean; affected: number }>("/api/admin/keywords/bulk", {
        method: "POST",
        body: { action, ids } as any,
      });
      showToast(`Bulk action completed on ${res.affected} keyword(s).`, "success");
      await loadData();
    } catch (err: any) {
      showToast(err.message || "Bulk action failed", "error");
    } finally {
      setBulkBusy(false);
    }
  };

  // Live Site WP Connection Test directly from expanded row
  const handleTestSite = async (projectId: string) => {
    setTestingSiteId(projectId);
    try {
      const res = await apiFetch<AdminSiteTestResult>(`/api/admin/projects/${projectId}/test-wp`, {
        method: "POST",
      });
      setSiteTestResults((prev) => ({
        ...prev,
        [projectId]: { ...res, testedAt: new Date().toISOString() },
      }));
      if (res.ok) {
        showToast(res.message || "WordPress connection healthy!", "success");
      } else {
        showToast(res.error || "WordPress connection failed", "error");
      }
    } catch (err: any) {
      showToast(err.message || "Failed to test connection", "error");
    } finally {
      setTestingSiteId(null);
    }
  };

  // Client-side CSV Export of current filtered platform keywords
  const handleExportCsv = () => {
    const headers = [
      "Keyword",
      "Status",
      "Tenant Name",
      "Tenant Email",
      "Tier",
      "Site Name",
      "WordPress URL",
      "Automation",
      "Category",
      "Cluster",
      "Tags",
      "Priority",
      "WP Post ID",
      "Published URL",
      "Last Error",
      "Executed / Updated At",
    ];
    const rows = [headers.join(",")];
    for (const k of items) {
      rows.push(
        [
          escapeCsvCell(k.keyword),
          escapeCsvCell(k.status),
          escapeCsvCell(k.user_full_name),
          escapeCsvCell(k.user_email),
          escapeCsvCell(k.user_tier),
          escapeCsvCell(k.project_name),
          escapeCsvCell(k.wp_base_url),
          escapeCsvCell(k.is_automation_enabled ? `Auto (${k.daily_quota}/day)` : "Paused"),
          escapeCsvCell(k.canonical_category || ""),
          escapeCsvCell(k.cluster || ""),
          escapeCsvCell(k.suggested_tags || ""),
          escapeCsvCell(k.priority),
          escapeCsvCell(k.wp_post_id || ""),
          escapeCsvCell(k.published_url || ""),
          escapeCsvCell(k.last_error || ""),
          escapeCsvCell(k.executed_at || k.updated_at || k.created_at),
        ].join(",")
      );
    }
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `platform_keywords_schedules_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const hasActiveFilters =
    userFilter !== "all" ||
    projectFilter !== "all" ||
    statusFilter !== "all" ||
    clusterFilter !== "all" ||
    searchQuery.trim().length > 0;

  return (
    <div className="space-y-6 pb-12">
      {/* ── HEADER & TOP ACTIONS ─────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start space-x-3">
          <div className="p-2.5 bg-gradient-to-br from-emerald-600 to-teal-600 text-white rounded-xl shadow-md shadow-emerald-600/20 shrink-0">
            <CalendarClock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center flex-wrap gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Global Keywords &amp; Schedules
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                {stats.total} Platform Topics
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Monitor, trigger, edit, retry, or manage every planned, scheduled, published, and failed keyword across all tenants and connected sites.
            </p>
          </div>
        </div>

        <div className="w-full sm:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <Button
            onClick={handleOpenAdd}
            className="col-span-2 sm:col-span-1 w-full sm:w-auto justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-9 px-3.5 shadow-sm flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Keyword</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={items.length === 0}
            className="w-full sm:w-auto justify-center h-9 text-xs border-slate-300 text-slate-700"
          >
            <FileDown className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
            <span>Export CSV</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={loading}
            className="w-full sm:w-auto justify-center h-9 text-xs border-slate-300 text-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* ── PLATFORM KEYWORD KPI CARDS (Clickable Quick Filters) ─────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
        {[
          {
            id: "all",
            label: "Total Topics",
            value: stats.total,
            sub: "All statuses",
            accent: "text-slate-900",
            ring: "border-slate-300 bg-slate-50/70",
          },
          {
            id: "planned",
            label: "In Queue (Planned)",
            value: stats.planned,
            sub: "Scheduled & ready",
            accent: "text-emerald-700",
            ring: "border-emerald-400 bg-emerald-50/60",
          },
          {
            id: "published",
            label: "Published Live",
            value: stats.published,
            sub: "Live on WordPress",
            accent: "text-teal-700",
            ring: "border-teal-400 bg-teal-50/60",
          },
          {
            id: "drafted",
            label: "WP Drafts",
            value: stats.drafted,
            sub: "Saved as draft",
            accent: "text-sky-700",
            ring: "border-sky-400 bg-sky-50/60",
          },
          {
            id: "in_progress",
            label: "Generating",
            value: stats.in_progress,
            sub: "Active pipeline",
            accent: "text-amber-700",
            ring: "border-amber-400 bg-amber-50/60",
          },
          {
            id: "failed",
            label: "Failed Runs",
            value: stats.failed,
            sub: stats.failed > 0 ? "Needs attention" : "All clean",
            accent: stats.failed > 0 ? "text-rose-600" : "text-slate-600",
            ring: "border-rose-400 bg-rose-50/60",
          },
        ].map((card) => {
          const active = statusFilter === card.id;
          return (
            <button
              key={card.id}
              onClick={() => setStatusFilter(card.id)}
              className={`text-left p-3 sm:p-4 rounded-xl border transition-all shadow-xs hover:shadow-sm ${
                active ? card.ring + " ring-1 ring-emerald-500/20" : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider truncate">
                {card.label}
              </div>
              <div className={`text-2xl font-black mt-1 ${card.accent}`}>{card.value}</div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate">{card.sub}</div>
            </button>
          );
        })}
      </div>

      {/* ── SEARCH, TENANT, SITE & STATUS FILTERS ────────────────────── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Live Search */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search keyword, user, domain, error..."
              className="pl-9 h-9 text-xs"
            />
          </div>

          {/* Filter by User / Tenant */}
          <div className="md:col-span-3">
            <select
              value={userFilter}
              onChange={(e) => {
                setUserFilter(e.target.value);
                setProjectFilter("all");
              }}
              className="w-full h-9 px-3 text-xs border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Users / Tenants ({users.length})</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.full_name ? `${u.full_name} (${u.email})` : u.email}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Connected Site / Project */}
          <div className="md:col-span-3">
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Connected Sites ({visibleProjects.length})</option>
              {visibleProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.wp_base_url ? `(${getDomain(p.wp_base_url)})` : "(No URL)"}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Cluster */}
          <div className="md:col-span-2">
            <select
              value={clusterFilter}
              onChange={(e) => setClusterFilter(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Clusters</option>
              {clusters.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Filter Pills + Clear Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {[
              { id: "all", label: "All" },
              { id: "planned", label: "In Queue" },
              { id: "published", label: "Published" },
              { id: "drafted", label: "WP Drafts" },
              { id: "in_progress", label: "Generating" },
              { id: "paused", label: "Paused" },
              { id: "failed", label: "Failed" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition whitespace-nowrap ${
                  statusFilter === tab.id
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              onClick={() => {
                setUserFilter("all");
                setProjectFilter("all");
                setStatusFilter("all");
                setClusterFilter("all");
                setSearchQuery("");
              }}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* ── BULK ACTIONS BAR (Visible when rows selected) ────────────── */}
      {selectedIds.size > 0 && (
        <div className="bg-slate-900 text-white px-4 py-3 rounded-xl shadow-md flex flex-wrap items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <CheckSquare className="w-4 h-4 text-emerald-400" />
            <span>
              <strong>{selectedIds.size}</strong> keyword(s) selected
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              disabled={bulkBusy}
              onClick={() => handleBulkAction("reset_planned")}
              className="h-8 text-xs bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
              <span>Reset to Queue</span>
            </Button>
            <Button
              size="sm"
              disabled={bulkBusy}
              onClick={() => handleBulkAction("pause")}
              className="h-8 text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold"
            >
              <Pause className="w-3.5 h-3.5 mr-1.5" />
              <span>Pause Selected</span>
            </Button>
            <Button
              size="sm"
              disabled={bulkBusy}
              onClick={() => handleBulkAction("delete")}
              className="h-8 text-xs bg-rose-600 hover:bg-rose-500 text-white"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              <span>Delete Selected</span>
            </Button>
            <button
              onClick={() => setSelectedIds(new Set())}
              className="text-xs text-slate-400 hover:text-white px-2"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── MAIN KEYWORDS & SCHEDULES TABLE ──────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead className="w-10 pl-4">
                <button
                  onClick={toggleSelectAll}
                  className="text-slate-400 hover:text-emerald-600 transition"
                  title={allSelected ? "Deselect all" : "Select all visible"}
                >
                  {allSelected ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>
              </TableHead>
              <TableHead className="font-bold text-slate-700 text-xs">Keyword / Topic</TableHead>
              <TableHead className="font-bold text-slate-700 text-xs">Tenant / User</TableHead>
              <TableHead className="font-bold text-slate-700 text-xs">Site &amp; Cron</TableHead>
              <TableHead className="font-bold text-slate-700 text-xs">Status</TableHead>
              <TableHead className="font-bold text-slate-700 text-xs">Schedule / Executed</TableHead>
              <TableHead className="font-bold text-slate-700 text-xs text-right pr-5">Admin Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-14 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
                    <span className="text-xs font-medium">Loading platform keywords &amp; schedules...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-14 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <CalendarClock className="w-8 h-8 text-slate-300" />
                    <div className="text-sm font-bold text-slate-700">No keywords match your filters</div>
                    <div className="text-xs text-slate-400">
                      Try clearing filters or add a new keyword for any tenant.
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              items.map((kw) => {
                const isExpanded = Boolean(expandedRows[kw.id]);
                const isSelected = selectedIds.has(kw.id);
                const isRunning = runningId === kw.id || kw.status === "in_progress";
                const domain = getDomain(kw.wp_base_url);
                const execTime = formatDateTime(kw.executed_at || kw.updated_at);
                const nextSlot = formatDateTime(kw.next_run_at);
                const siteTest = kw.project_id ? siteTestResults[kw.project_id] : undefined;

                return (
                  <React.Fragment key={kw.id}>
                    <TableRow
                      className={`transition text-xs ${
                        isSelected ? "bg-emerald-50/40" : "hover:bg-slate-50/80"
                      }`}
                    >
                      {/* Selection Checkbox */}
                      <TableCell className="pl-4 align-top pt-4">
                        <button
                          onClick={() => toggleSelect(kw.id)}
                          className="text-slate-400 hover:text-emerald-600 transition"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </TableCell>

                      {/* Keyword & Topic Metadata */}
                      <TableCell className="py-3.5 max-w-[320px]">
                        <div className="flex items-start gap-2">
                          <button
                            onClick={() => toggleExpand(kw.id)}
                            className="p-0.5 mt-0.5 text-slate-400 hover:text-emerald-600 transition shrink-0"
                            title="Inspect details"
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>

                          <div className="min-w-0 space-y-1">
                            <div
                              onClick={() => toggleExpand(kw.id)}
                              className="font-bold text-slate-900 text-xs sm:text-sm hover:text-emerald-700 cursor-pointer leading-snug"
                            >
                              {kw.keyword}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {kw.canonical_category && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                                  {kw.canonical_category}
                                </span>
                              )}
                              {kw.cluster && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-600">
                                  {kw.cluster}
                                </span>
                              )}
                              <span className="text-[10px] font-mono text-slate-400">
                                P{kw.priority || 1} · {kw.blogpost_subtype || kw.content_type || "BlogPost"}
                              </span>
                            </div>

                            {kw.last_error && (
                              <div
                                onClick={() => toggleExpand(kw.id)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-medium cursor-pointer max-w-full"
                                title={kw.last_error}
                              >
                                <AlertTriangle className="w-3 h-3 shrink-0" />
                                <span className="truncate max-w-[240px]">{kw.last_error}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* Tenant / User */}
                      <TableCell className="py-3.5 align-top">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900 truncate max-w-[140px]">
                              {kw.user_full_name || "User"}
                            </span>
                            <Badge variant="outline" className="text-[9px] px-1.5 py-0 capitalize">
                              {kw.user_tier}
                            </Badge>
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono truncate max-w-[175px]">
                            {kw.user_email}
                          </div>
                          {kw.user_suspended && (
                            <span className="inline-block text-[9px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-700">
                              Suspended
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Connected Site & Cron */}
                      <TableCell className="py-3.5 align-top">
                        <div className="space-y-1">
                          <div className="font-semibold text-slate-800 text-xs truncate max-w-[155px]">
                            {kw.project_name}
                          </div>
                          {domain ? (
                            <a
                              href={kw.wp_base_url.startsWith("http") ? kw.wp_base_url : `https://${kw.wp_base_url}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:underline"
                            >
                              <Globe className="w-3 h-3 shrink-0" />
                              <span className="truncate max-w-[130px]">{domain}</span>
                              <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                            </a>
                          ) : (
                            <span className="text-[10px] text-rose-500 font-medium">No WP URL configured</span>
                          )}
                          <div>
                            {kw.is_automation_enabled ? (
                              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                Auto · {kw.daily_quota}/day
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-slate-100 text-slate-500">
                                Cron Paused
                              </span>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-3.5 align-top whitespace-nowrap">
                        {kw.status === "published" && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            Published
                          </span>
                        )}
                        {kw.status === "drafted" && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
                            WP Draft
                          </span>
                        )}
                        {kw.status === "planned" && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            <Clock className="w-3 h-3 text-emerald-600" />
                            In Queue
                          </span>
                        )}
                        {kw.status === "in_progress" && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            Generating
                          </span>
                        )}
                        {kw.status === "paused" && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            <Pause className="w-3 h-3" />
                            Paused
                          </span>
                        )}
                        {kw.status === "failed" && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                            <AlertTriangle className="w-3 h-3" />
                            Failed
                          </span>
                        )}
                      </TableCell>

                      {/* Schedule / Execution Time */}
                      <TableCell className="py-3.5 align-top whitespace-nowrap">
                        {kw.status === "planned" ? (
                          <div className="space-y-0.5">
                            <div className="text-xs font-semibold text-slate-700">
                              {kw.is_automation_enabled ? "Scheduled Next" : "Awaiting Manual Run"}
                            </div>
                            {nextSlot ? (
                              <div className="text-[11px] font-mono text-emerald-700 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {nextSlot.date} · {nextSlot.time}
                              </div>
                            ) : (
                              <div className="text-[11px] text-slate-400">Cron disabled</div>
                            )}
                          </div>
                        ) : execTime ? (
                          <div className="space-y-0.5">
                            <div className="text-xs font-semibold text-slate-800">{execTime.date}</div>
                            <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {execTime.time}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 font-mono">—</span>
                        )}
                      </TableCell>

                      {/* Admin Actions */}
                      <TableCell className="py-3.5 align-top text-right whitespace-nowrap pr-4">
                        <div className="inline-flex items-center gap-1">
                          {/* Run / Publish Now */}
                          {(kw.status === "planned" || kw.status === "failed" || kw.status === "paused") && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isRunning}
                              onClick={() => handleRunNow(kw)}
                              className="h-7 px-2 text-xs text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                              title="Generate & Publish Now"
                            >
                              {isRunning ? (
                                <RefreshCw className="w-3 h-3 animate-spin" />
                              ) : (
                                <Play className="w-3 h-3 fill-emerald-600" />
                              )}
                            </Button>
                          )}

                          {/* Reset / Retry to Queue */}
                          {(kw.status === "failed" || kw.status === "paused" || kw.status === "in_progress") && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleQuickStatus(kw, "planned")}
                              className="h-7 px-2 text-xs text-sky-700 border-sky-200 hover:bg-sky-50"
                              title="Reset back to Planned Queue"
                            >
                              <RotateCcw className="w-3 h-3" />
                            </Button>
                          )}

                          {/* Pause Planned Keyword */}
                          {kw.status === "planned" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleQuickStatus(kw, "paused")}
                              className="h-7 px-2 text-xs text-amber-700 border-amber-200 hover:bg-amber-50"
                              title="Pause Keyword"
                            >
                              <Pause className="w-3 h-3" />
                            </Button>
                          )}

                          {/* Live URL */}
                          {kw.published_url && (
                            <a
                              href={kw.published_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center h-7 w-7 rounded-md border border-slate-200 text-emerald-700 hover:bg-emerald-50 transition"
                              title="Open Published WordPress Post"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {/* Edit */}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenEdit(kw)}
                            className="h-7 px-2 text-xs text-slate-600 hover:text-emerald-700 hover:border-emerald-300"
                            title="Edit keyword & status"
                          >
                            <Edit className="w-3 h-3" />
                          </Button>

                          {/* Delete */}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(kw)}
                            className="h-7 px-2 text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
                            title="Delete keyword"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>

                    {/* ── EXPANDED ROW DETAILS & ERROR DIAGNOSTICS ── */}
                    {isExpanded && (
                      <TableRow className="bg-slate-50/95 border-b border-slate-200">
                        <TableCell colSpan={7} className="p-4 sm:p-5">
                          <div className="space-y-4">
                            {/* Error Diagnostics Box if Failed */}
                            {kw.last_error && (
                              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 text-rose-800 font-bold text-xs">
                                    <ShieldAlert className="w-4 h-4 text-rose-600" />
                                    <span>Execution / Connection Error Log</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {kw.project_id && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        disabled={testingSiteId === kw.project_id}
                                        onClick={() => handleTestSite(kw.project_id!)}
                                        className="h-7 text-[11px] bg-white border-rose-300 text-rose-700 hover:bg-rose-100"
                                      >
                                        {testingSiteId === kw.project_id ? (
                                          <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                                        ) : (
                                          <Wifi className="w-3 h-3 mr-1" />
                                        )}
                                        Test Site WP Connection
                                      </Button>
                                    )}
                                    <Button
                                      size="sm"
                                      onClick={() => handleQuickStatus(kw, "planned")}
                                      className="h-7 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white"
                                    >
                                      <RotateCcw className="w-3 h-3 mr-1" />
                                      Clear Error &amp; Requeue
                                    </Button>
                                  </div>
                                </div>
                                <div className="text-xs text-rose-900 font-mono bg-white/80 p-3 rounded-lg border border-rose-200/80 whitespace-pre-wrap break-words">
                                  {kw.last_error}
                                </div>

                                {siteTest && (
                                  <div
                                    className={`p-2.5 rounded-lg text-xs border flex items-center gap-2 ${
                                      siteTest.ok
                                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                        : "bg-amber-50 border-amber-200 text-amber-900"
                                    }`}
                                  >
                                    {siteTest.ok ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                    ) : (
                                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                                    )}
                                    <span>
                                      <strong>Live Test ({siteTest.latencyMs}ms):</strong>{" "}
                                      {siteTest.ok ? siteTest.message : siteTest.error}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Metadata Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                              <div className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1">
                                <div className="text-[10px] font-bold uppercase text-slate-400">
                                  Content &amp; Funnel
                                </div>
                                <div className="font-semibold text-slate-800">
                                  {kw.content_type} ({kw.blogpost_subtype || "Guide"})
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  Funnel: <strong>{kw.funnel_stage || "TOFU"}</strong> · Class:{" "}
                                  <strong>{kw.class_hint || "B"}</strong> · Priority: <strong>P{kw.priority}</strong>
                                </div>
                              </div>

                              <div className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1">
                                <div className="text-[10px] font-bold uppercase text-slate-400">
                                  Site Schedule &amp; Posture
                                </div>
                                <div className="font-semibold text-slate-800">
                                  {kw.publish_posture === "auto_publish" ? "Auto Publish Live" : "Always Save Draft"}
                                </div>
                                <div className="text-[11px] text-slate-500 font-mono">
                                  Cron: {kw.cron_schedule} ({kw.cron_timezone})
                                </div>
                              </div>

                              <div className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1">
                                <div className="text-[10px] font-bold uppercase text-slate-400">
                                  WordPress Post Info
                                </div>
                                {kw.published_url ? (
                                  <a
                                    href={kw.published_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-emerald-700 font-semibold hover:underline flex items-center gap-1 break-all"
                                  >
                                    <span>Post #{kw.wp_post_id || "Live"}</span>
                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                  </a>
                                ) : (
                                  <div className="text-slate-500">Not published yet</div>
                                )}
                                <div className="text-[11px] text-slate-400">
                                  Created: {formatDateTime(kw.created_at)?.date || "—"}
                                </div>
                              </div>

                              <div className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1">
                                <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                                  <Tag className="w-3 h-3" /> Tags &amp; Notes
                                </div>
                                <div className="text-slate-700 font-medium truncate">
                                  {kw.suggested_tags || "No tags specified"}
                                </div>
                                <div className="text-[11px] text-slate-500 line-clamp-2">
                                  {kw.notes || "No editorial notes"}
                                </div>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* ── ADD / EDIT KEYWORD MODAL ─────────────────────────────────── */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen} maxWidthClass="max-w-xl">
        <DialogContent onClose={() => setIsFormOpen(false)}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <span>{isEditing ? "Edit Platform Keyword" : "Add Keyword for Tenant"}</span>
            </DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Modify topic metadata, priority, status, or clear execution errors."
                : "Schedule a new blog topic directly into any user's connected WordPress site queue."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4 mt-3">
            {!isEditing && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target User / Tenant *
                  </label>
                  <select
                    required
                    value={formData.user_id}
                    onChange={(e) => {
                      const uid = e.target.value;
                      const firstProj = projects.find((p) => p.user_id === uid);
                      setFormData((prev) => ({
                        ...prev,
                        user_id: uid,
                        project_id: firstProj?.id || "",
                      }));
                    }}
                    className="w-full h-9 px-2.5 text-xs border border-input rounded-md bg-white"
                  >
                    <option value="">Select user...</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.full_name ? `${u.full_name} (${u.email})` : u.email}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Site / Project
                  </label>
                  <select
                    value={formData.project_id}
                    onChange={(e) => setFormData((prev) => ({ ...prev, project_id: e.target.value }))}
                    className="w-full h-9 px-2.5 text-xs border border-input rounded-md bg-white"
                  >
                    {formUserProjects.length === 0 ? (
                      <option value="">Default Website</option>
                    ) : (
                      formUserProjects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} {p.wp_base_url ? `(${getDomain(p.wp_base_url)})` : ""}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Focus Keyword / Article Topic *
              </label>
              <Input
                required
                value={formData.keyword}
                onChange={(e) => setFormData((prev) => ({ ...prev, keyword: e.target.value }))}
                placeholder="e.g. Best CRM software for small businesses in 2026"
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
                  className="w-full h-9 px-2.5 text-xs border border-input rounded-md bg-background"
                >
                  <option value="planned">Planned (In Queue)</option>
                  <option value="paused">Paused</option>
                  <option value="published">Published</option>
                  <option value="drafted">WP Draft</option>
                  <option value="in_progress">In Progress</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Priority (1 = High)</label>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  value={formData.priority}
                  onChange={(e) => setFormData((prev) => ({ ...prev, priority: parseInt(e.target.value) || 1 }))}
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Funnel Stage</label>
                <select
                  value={formData.funnel_stage}
                  onChange={(e) => setFormData((prev) => ({ ...prev, funnel_stage: e.target.value }))}
                  className="w-full h-9 px-2.5 text-xs border border-input rounded-md bg-background"
                >
                  <option value="TOFU">TOFU (Informational)</option>
                  <option value="MOFU">MOFU (Comparison)</option>
                  <option value="BOFU">BOFU (Commercial)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">WordPress Category</label>
                <Input
                  value={formData.canonical_category}
                  onChange={(e) => setFormData((prev) => ({ ...prev, canonical_category: e.target.value }))}
                  placeholder="e.g. Insurance, Finance"
                  className="h-9 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Topic Cluster</label>
                <Input
                  value={formData.cluster}
                  onChange={(e) => setFormData((prev) => ({ ...prev, cluster: e.target.value }))}
                  placeholder="e.g. Health Insurance"
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Suggested Tags (comma-separated)</label>
              <Input
                value={formData.suggested_tags}
                onChange={(e) => setFormData((prev) => ({ ...prev, suggested_tags: e.target.value }))}
                placeholder="tag1, tag2, tag3"
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Editorial Brief / Notes</label>
              <Textarea
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder="Special instructions or focus angles..."
                className="text-xs"
              />
            </div>

            {isEditing && (
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.clear_error}
                  onChange={(e) => setFormData((prev) => ({ ...prev, clear_error: e.target.checked }))}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Clear any stored failure error log on save</span>
              </label>
            )}

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={savingForm}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              >
                {savingForm ? "Saving..." : isEditing ? "Save Changes" : "Add to Queue"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
