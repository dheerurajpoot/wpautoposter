"use client";

import React, { useEffect, useState, useMemo } from "react";
import { apiFetch, AdminUserRecord } from "@/lib/api";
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

function formatRelativeTime(dateString?: string): string {
  if (!dateString) return "";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "";
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays <= 0) {
      if (diffHours <= 0) return "Just now";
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

function formatFullDate(dateString?: string): string {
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

export function AdminUsersTab() {
  const { user: currentAdmin } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "quota" | "name">("newest");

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

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{ users: AdminUserRecord[] }>("/api/admin/users");
      setUsers(data.users || []);
    } catch (err: any) {
      showToast(err.message || "Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast("Email copied to clipboard", "success");
    setTimeout(() => setCopiedId(null), 2000);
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

      showToast(`User ${selectedUser.email} upgraded to ${editTier} successfully!`, "success");
      setIsEditOpen(false);
      loadUsers();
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
      loadUsers();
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
      loadUsers();
    } catch (err: any) {
      showToast(err.message || "Failed to delete user", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  // Computed summary metrics
  const stats = useMemo(() => {
    const total = users.length;
    const paid = users.filter((u) => u.subscription_tier && u.subscription_tier !== "free").length;
    const free = users.filter((u) => !u.subscription_tier || u.subscription_tier === "free").length;
    const automated = users.filter((u) => Boolean(u.is_automation_enabled)).length;
    const suspended = users.filter((u) => Boolean(u.is_suspended)).length;
    const connectedSites = users.filter((u) => Boolean(u.wp_base_url)).length;
    return { total, paid, free, automated, suspended, connectedSites };
  }, [users]);

  // Filtered & Sorted Users
  const filteredUsers = useMemo(() => {
    return users
      .filter((u) => {
        // Search query filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = (u.full_name || "").toLowerCase().includes(q);
          const matchEmail = (u.email || "").toLowerCase().includes(q);
          const matchSite = (u.wp_base_url || "").toLowerCase().includes(q);
          if (!matchName && !matchEmail && !matchSite) return false;
        }

        // Tier filter
        if (tierFilter !== "all") {
          if ((u.subscription_tier || "free").toLowerCase() !== tierFilter) return false;
        }

        // Status filter
        if (statusFilter === "active") {
          if (u.is_suspended || u.subscription_status === "expired") return false;
        } else if (statusFilter === "suspended") {
          if (!u.is_suspended) return false;
        } else if (statusFilter === "expired") {
          if (u.subscription_status !== "expired") return false;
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
        if (sortBy === "name") {
          return (a.full_name || a.email).localeCompare(b.full_name || b.email);
        }
        return 0;
      });
  }, [users, searchQuery, tierFilter, statusFilter, sortBy]);

  return (
    <div className="space-y-6">
      {/* Page Title & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-sm">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
                <span>Tenant & User Management</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200">
                  {users.length} Registered
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Audit registered users, registration dates, connected WordPress sites, subscription cycles, and account security.
              </p>
            </div>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={loadUsers} className="self-start sm:self-auto shadow-xs">
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Users</span>
        </Button>
      </div>

      {/* Analytics KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Total Tenants</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{stats.total}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{stats.connectedSites} sites connected</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-indigo-600 font-medium">
            <span>Paid Subscribers</span>
            <Zap className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-indigo-600 mt-2">{stats.paid}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {stats.total > 0 ? `${Math.round((stats.paid / stats.total) * 100)}% conversion` : "0%"}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Free Tier</span>
            <Layers className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-700 mt-2">{stats.free}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">3 articles / month quota</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-emerald-600 font-medium">
            <span>Active Automations</span>
            <Globe className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-2">{stats.automated}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Cron posting enabled</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs text-rose-600 font-medium">
            <span>Suspended</span>
            <Ban className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-600 mt-2">{stats.suspended}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Platform access blocked</div>
        </div>
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Live Search */}
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <Input
              type="text"
              placeholder="Search by name, email, or WordPress site domain..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>

          {/* Tier Filter */}
          <div className="sm:col-span-2">
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Tiers</option>
              <option value="free">Free (3/mo)</option>
              <option value="starter">Starter (30/mo)</option>
              <option value="pro">Pro (100/mo)</option>
              <option value="agency">Agency (300/mo)</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="sm:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-9 px-3 text-xs border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="expired">Expired Plan</option>
              <option value="suspended">Suspended Accounts</option>
              <option value="admin">Platform Admins</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="sm:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full h-9 px-3 text-xs border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="newest">Sort: Newest Joined First</option>
              <option value="oldest">Sort: Oldest Joined First</option>
              <option value="quota">Sort: Most Articles Used</option>
              <option value="name">Sort: Name (A to Z)</option>
            </select>
          </div>
        </div>

        {/* Filter count indicator */}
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
              className="text-indigo-600 hover:text-indigo-800 font-semibold"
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
              <TableHead className="font-bold text-slate-700 text-xs">Plan & Expiry</TableHead>
              <TableHead className="font-bold text-slate-700 text-xs">Quota Usage</TableHead>
              <TableHead className="font-bold text-slate-700 text-xs">Connected Site & Cron</TableHead>
              <TableHead className="font-bold text-slate-700 text-xs">Status</TableHead>
              <TableHead className="font-bold text-slate-700 text-xs text-right pr-6">Admin Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <RefreshCw className="w-5 h-5 animate-spin text-indigo-500" />
                    <span className="text-xs font-medium">Loading platform tenants...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-slate-400">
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
                const isPaid = u.subscription_tier && u.subscription_tier !== "free";

                // Initial avatar circle
                const initial = (u.full_name || u.email || "U").charAt(0).toUpperCase();

                return (
                  <TableRow key={u.id} className="hover:bg-slate-50/80 transition text-xs">
                    {/* User / Identity */}
                    <TableCell className="py-3.5">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
                          {initial}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center space-x-1.5 flex-wrap">
                            <span className="font-bold text-slate-900 text-xs truncate max-w-[150px]">
                              {u.full_name || "—"}
                            </span>
                            {u.role === "admin" && (
                              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                <Shield className="w-2.5 h-2.5 mr-0.5 fill-amber-700" />
                                Admin
                              </span>
                            )}
                            {isCurrentAdmin && (
                              <span className="text-[10px] text-indigo-600 font-semibold">(You)</span>
                            )}
                          </div>
                          <div className="flex items-center space-x-1 text-slate-500 text-[11px] mt-0.5">
                            <span className="truncate max-w-[180px]">{u.email}</span>
                            <button
                              onClick={() => copyToClipboard(u.email, u.id)}
                              className="text-slate-400 hover:text-indigo-600 p-0.5 rounded transition"
                              title="Copy email"
                            >
                              {copiedId === u.id ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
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

                    {/* Plan Tier & Expiration */}
                    <TableCell className="py-3.5 whitespace-nowrap">
                      <div className="flex items-center space-x-1.5">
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
                          className="capitalize text-[11px] font-bold"
                        >
                          {u.subscription_tier || "free"}
                        </Badge>

                        {isExpired ? (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold border border-rose-200">
                            Expired
                          </span>
                        ) : isPaid ? (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                            Active
                          </span>
                        ) : null}
                      </div>

                      {u.quota_resets_at && (
                        <div className="text-[10px] text-slate-400 mt-1 flex items-center space-x-1">
                          <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>
                            {isExpired ? "Expired on:" : "Renews on:"}{" "}
                            <strong className="text-slate-600 font-semibold">
                              {new Date(u.quota_resets_at).toLocaleDateString([], {
                                month: "short",
                                day: "numeric",
                              })}
                            </strong>
                          </span>
                        </div>
                      )}
                    </TableCell>

                    {/* Quota Usage */}
                    <TableCell className="py-3.5 min-w-[130px]">
                      <div className="flex items-center justify-between text-[11px] mb-1 font-mono">
                        <span className="font-bold text-slate-800">
                          {used} / {quota}
                        </span>
                        <span className="text-slate-400 text-[10px]">{percent}%</span>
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
                      <div className="text-[10px] text-slate-400 mt-1">
                        {Math.max(0, quota - used)} articles left
                      </div>
                    </TableCell>

                    {/* Connected WordPress Site & Automation */}
                    <TableCell className="py-3.5">
                      {siteDomain ? (
                        <div className="space-y-1">
                          <a
                            href={
                              u.wp_base_url?.startsWith("http")
                                ? u.wp_base_url
                                : `https://${u.wp_base_url}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 font-semibold text-indigo-600 hover:text-indigo-800 text-xs"
                          >
                            <Globe className="w-3 h-3 shrink-0" />
                            <span className="truncate max-w-[130px]">{siteDomain}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>

                          <div className="flex items-center space-x-1.5 flex-wrap gap-y-0.5">
                            {u.is_automation_enabled ? (
                              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                Cron: {u.daily_quota || 1}/day
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-400">Cron: Paused</span>
                            )}
                            {typeof u.total_keywords === "number" && (
                              <span className="text-[10px] text-slate-500 font-mono">
                                • {u.published_keywords || 0}/{u.total_keywords} posts
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">No WP Site</span>
                      )}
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
                        {/* Edit Plan */}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditModal(u)}
                          className="text-xs h-7 px-2 text-slate-700 hover:text-indigo-600 hover:border-indigo-300"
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
                          {u.is_suspended ? (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              <span>Unban</span>
                            </>
                          ) : (
                            <>
                              <Ban className="w-3 h-3 mr-1" />
                              <span>Suspend</span>
                            </>
                          )}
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

      {/* MODAL 1: Edit Tier & Bonus Quota */}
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
                className="w-full px-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="free">Free (3 articles / mo)</option>
                <option value="starter">Starter (30 articles / mo)</option>
                <option value="pro">Pro Publisher (100 articles / mo)</option>
                <option value="agency">Agency Scale (300 articles / mo)</option>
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
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                Save Plan Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 2: Delete User Confirmation Dialog */}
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
