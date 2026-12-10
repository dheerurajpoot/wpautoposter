"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  apiFetch,
  AdminSupportTicketRecord,
  SupportMessageRecord,
  AdminSupportStats,
} from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import {
  LifeBuoy,
  Search,
  RefreshCw,
  Send,
  CheckCircle2,
  Clock,
  Inbox,
  Globe,
  Mail,
  Phone,
  ShieldCheck,
  Trash2,
  Sparkles,
  ExternalLink,
  MessageSquare,
} from "lucide-react";

const CATEGORY_LABELS: Record<string, string> = {
  wordpress: "WordPress Connection",
  publishing: "Article Publishing & SEO",
  billing: "Billing & Subscription",
  account: "Account & Projects",
  feature: "Feature Request",
  general: "General Question",
};

const QUICK_SOLUTIONS = [
  {
    label: "WP App Password Fix",
    body: "Hi! Please go to WordPress Admin → Users → Profile → Application Passwords, generate a fresh Application Password, paste it into WPAutoPoster → Connect & Settings, and click Save & Test Connection. Let us know once done!",
  },
  {
    label: "Plan / Quota Activated",
    body: "Hi! We have reviewed your account and updated your subscription plan & monthly quota. Please refresh your dashboard to see the updated limits. Let us know if you need anything else!",
  },
  {
    label: "Investigating Issue",
    body: "Hi! Thanks for reaching out. Our engineering team is reviewing your site logs and configuration right now—we will follow up here shortly with a full resolution.",
  },
];

function getStatusBadgeStyle(status: string): {
  label: string;
  bg: string;
  color: string;
  border: string;
} {
  switch (status) {
    case "open":
      return { label: "Open", bg: "#fdece0", color: "#c6510c", border: "rgba(242,122,46,0.35)" };
    case "in_progress":
      return { label: "In Progress", bg: "#eef4ff", color: "#2563eb", border: "rgba(37,99,235,0.28)" };
    case "answered":
      return { label: "Answered", bg: "#eaf9ef", color: "#15803d", border: "#bbf7d0" };
    case "resolved":
    case "closed":
      return { label: "Resolved", bg: "#f1f5f9", color: "#475569", border: "#e2e8f0" };
    default:
      return { label: status, bg: "#f8f3eb", color: "#5a6578", border: "rgba(29,41,63,0.12)" };
  }
}

function getPriorityStyle(priority: string): { label: string; dot: string; color: string } {
  switch (priority) {
    case "urgent":
      return { label: "Urgent", dot: "#dc2626", color: "#b91c1c" };
    case "high":
      return { label: "High", dot: "#f27a2e", color: "#c6510c" };
    case "low":
      return { label: "Low", dot: "#94a3b8", color: "#64748b" };
    default:
      return { label: "Normal", dot: "#2563eb", color: "#1d4ed8" };
  }
}

function formatTimeAgo(dateStr?: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatTimestamp(dateStr?: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function cleanPhoneForWa(phone?: string): string {
  if (!phone) return "";
  return phone.replace(/[^\d]/g, "");
}

export function AdminSupportTab() {
  const { showToast } = useToast();

  const [tickets, setTickets] = useState<AdminSupportTicketRecord[]>([]);
  const [stats, setStats] = useState<AdminSupportStats>({
    total: 0,
    open: 0,
    inProgress: 0,
    answered: 0,
    resolved: 0,
    unreadByAdmin: 0,
  });
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Active Ticket Inspector
  const [selectedTicket, setSelectedTicket] = useState<AdminSupportTicketRecord | null>(null);
  const [messages, setMessages] = useState<SupportMessageRecord[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Admin Reply Composer
  const [replyText, setReplyText] = useState("");
  const [replyNextStatus, setReplyNextStatus] = useState<"answered" | "resolved" | "in_progress">("answered");
  const [sendingReply, setSendingReply] = useState(false);
  const [updatingMeta, setUpdatingMeta] = useState(false);

  const threadEndRef = useRef<HTMLDivElement | null>(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (categoryFilter !== "all") qs.set("category", categoryFilter);
      if (search.trim()) qs.set("search", search.trim());
      const url = `/api/admin/support/tickets${qs.toString() ? `?${qs.toString()}` : ""}`;
      const res = await apiFetch<{ tickets: AdminSupportTicketRecord[]; stats: AdminSupportStats }>(url);
      setTickets(res.tickets || []);
      if (res.stats) setStats(res.stats);
      return res.tickets || [];
    } catch (err: any) {
      showToast(err.message || "Failed to load support tickets", "error");
      return [];
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, search, showToast]);

  const openTicket = useCallback(
    async (ticketId: string) => {
      setLoadingDetail(true);
      try {
        const res = await apiFetch<{
          ticket: AdminSupportTicketRecord;
          messages: SupportMessageRecord[];
        }>(`/api/admin/support/tickets/${ticketId}`);
        setSelectedTicket(res.ticket);
        setMessages(res.messages || []);
        setTickets((prev) =>
          prev.map((t) => (t.id === ticketId ? { ...t, unread_by_admin: false } : t))
        );
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("support-updated"));
        }
      } catch (err: any) {
        showToast(err.message || "Failed to open ticket", "error");
      } finally {
        setLoadingDetail(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  useEffect(() => {
    if (messages.length > 0) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;

    setSendingReply(true);
    try {
      const res = await apiFetch<{
        ok: boolean;
        message: SupportMessageRecord;
        ticket: AdminSupportTicketRecord;
      }>(`/api/admin/support/tickets/${selectedTicket.id}/reply`, {
        method: "POST",
        body: {
          body: replyText.trim(),
          status: replyNextStatus,
        } as any,
      });

      setMessages((prev) => [...prev, res.message]);
      setSelectedTicket((prev) => (prev ? { ...prev, status: res.ticket.status, unread_by_admin: false } : prev));
      setReplyText("");
      await loadTickets();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("support-updated"));
      }
      showToast("Solution reply sent to user!", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to send reply", "error");
    } finally {
      setSendingReply(false);
    }
  };

  const handleUpdateTicketMeta = async (patch: { status?: string; priority?: string }) => {
    if (!selectedTicket) return;
    setUpdatingMeta(true);
    try {
      const res = await apiFetch<{ ok: boolean; ticket: AdminSupportTicketRecord }>(
        `/api/admin/support/tickets/${selectedTicket.id}`,
        {
          method: "PATCH",
          body: patch as any,
        }
      );
      setSelectedTicket((prev) =>
        prev ? { ...prev, status: res.ticket.status, priority: res.ticket.priority } : prev
      );
      await loadTickets();
      showToast("Ticket updated", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to update ticket", "error");
    } finally {
      setUpdatingMeta(false);
    }
  };

  const handleDeleteTicket = async () => {
    if (!selectedTicket) return;
    if (!confirm(`Delete support ticket "${selectedTicket.subject}" permanently?`)) return;
    try {
      await apiFetch(`/api/admin/support/tickets/${selectedTicket.id}`, { method: "DELETE" });
      showToast("Support ticket deleted", "success");
      setSelectedTicket(null);
      setMessages([]);
      await loadTickets();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("support-updated"));
      }
    } catch (err: any) {
      showToast(err.message || "Failed to delete ticket", "error");
    }
  };

  return (
    <div
      className="max-w-7xl mx-auto space-y-6 pb-10"
      style={{ fontFamily: '"Instrument Sans", system-ui, -apple-system, sans-serif' }}
    >
      {/* ── TOP ADMIN HEADER BANNER ──────────────────────────────────────── */}
      <div
        className="relative overflow-hidden rounded-[22px] p-4 sm:p-7 text-white shadow-lg"
        style={{
          background: "linear-gradient(155deg, #162033 0%, #0d1526 100%)",
          border: "1px solid rgba(255,255,255,0.09)",
        }}
      >
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full"
          style={{ background: "radial-gradient(rgba(242,122,46,0.28), transparent 70%)" }}
        />
        <div
          className="pointer-events-none absolute -bottom-20 left-1/3 h-52 w-52 rounded-full"
          style={{ background: "radial-gradient(rgba(37,99,235,0.22), transparent 70%)" }}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase"
              style={{
                background: "rgba(242, 122, 46, 0.18)",
                border: "1px solid rgba(242, 122, 46, 0.42)",
                color: "#ffba8c",
                fontFamily: '"JetBrains Mono", monospace',
              }}
            >
              <LifeBuoy className="w-3.5 h-3.5" />
              <span>Admin Support Desk</span>
            </div>
            <h1
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
              style={{ fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}
            >
              User Support Requests &amp; Solutions
            </h1>
            <p className="text-sm text-[#c5d1e3] max-w-2xl">
              View every customer problem across the platform, inspect their plan &amp; WordPress site context, and reply directly with solutions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadTickets()}
            disabled={loading}
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 transition shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Inbox</span>
          </button>
        </div>

        {/* Live Stats Strip */}
        <div className="relative z-10 mt-5 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
          <div className="rounded-xl px-3 py-2.5 bg-white/5 border border-white/10">
            <div className="text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-wider text-[#93a6c0] truncate">Needs Attention</div>
            <div className="text-lg sm:text-xl font-extrabold text-[#ffba8c] mt-0.5">{stats.unreadByAdmin}</div>
          </div>
          <div className="rounded-xl px-3 py-2.5 bg-white/5 border border-white/10">
            <div className="text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-wider text-[#93a6c0] truncate">Open</div>
            <div className="text-lg sm:text-xl font-extrabold text-white mt-0.5">{stats.open}</div>
          </div>
          <div className="rounded-xl px-3 py-2.5 bg-white/5 border border-white/10">
            <div className="text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-wider text-[#93a6c0] truncate">In Progress</div>
            <div className="text-lg sm:text-xl font-extrabold text-[#93c5fd] mt-0.5">{stats.inProgress}</div>
          </div>
          <div className="rounded-xl px-3 py-2.5 bg-white/5 border border-white/10">
            <div className="text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-wider text-[#93a6c0] truncate">Answered</div>
            <div className="text-lg sm:text-xl font-extrabold text-[#6ee7b7] mt-0.5">{stats.answered}</div>
          </div>
          <div className="rounded-xl px-3 py-2.5 bg-white/5 border border-white/10 col-span-2 sm:col-span-1">
            <div className="text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-wider text-[#93a6c0] truncate">Resolved</div>
            <div className="text-lg sm:text-xl font-extrabold text-[#cbd5e1] mt-0.5">{stats.resolved}</div>
          </div>
        </div>
      </div>

      {/* ── SEARCH & FILTER BAR ──────────────────────────────────────────── */}
      <div
        className="rounded-[18px] p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs"
        style={{
          background: "#ffffff",
          border: "1px solid rgba(29, 41, 63, 0.09)",
        }}
      >
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: "all", label: `All (${stats.total})` },
            { id: "needs_reply", label: `Needs Reply (${stats.unreadByAdmin})` },
            { id: "open", label: "Open" },
            { id: "in_progress", label: "In Progress" },
            { id: "answered", label: "Answered" },
            { id: "resolved", label: "Resolved" },
          ].map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold transition"
                style={
                  active
                    ? { background: "#162033", color: "#ffffff" }
                    : { background: "#fdf8f0", color: "#5a6578", border: "1px solid rgba(29,41,63,0.08)" }
                }
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium outline-none"
            style={{
              background: "#fdf8f0",
              border: "1px solid rgba(29, 41, 63, 0.14)",
              color: "#1d293f",
            }}
          >
            <option value="all">All Categories</option>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>

          <div className="relative min-w-[220px] flex-1 md:flex-initial">
            <Search className="w-3.5 h-3.5 text-[#5a6578] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user, email, subject..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs outline-none"
              style={{
                background: "#fdf8f0",
                border: "1px solid rgba(29, 41, 63, 0.14)",
                color: "#1d293f",
              }}
            />
          </div>
        </div>
      </div>

      {/* ── MAIN 2-PANE INBOX & SOLUTION WORKSPACE ───────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT PANE: TICKET QUEUE (5 cols) */}
        <div
          className="lg:col-span-5 rounded-[20px] overflow-hidden shadow-sm"
          style={{
            background: "#ffffff",
            border: "1px solid rgba(29, 41, 63, 0.09)",
          }}
        >
          <div
            className="px-4 py-3.5 flex items-center justify-between"
            style={{
              background: "#fdf8f0",
              borderBottom: "1px solid rgba(29, 41, 63, 0.09)",
            }}
          >
            <span
              className="text-sm font-extrabold"
              style={{ color: "#1d293f", fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}
            >
              Ticket Queue ({tickets.length})
            </span>
            <span className="text-[11px] font-medium" style={{ color: "#5a6578" }}>
              Newest activity first
            </span>
          </div>

          <div className="divide-y divide-slate-100 max-h-[650px] overflow-y-auto">
            {loading && tickets.length === 0 ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-24 rounded-xl bg-[#fdf8f0] animate-pulse" />
                ))}
              </div>
            ) : tickets.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <div
                  className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
                  style={{ background: "#eaf9ef", color: "#15803d" }}
                >
                  <Inbox className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold" style={{ color: "#1d293f" }}>
                  No support tickets found
                </p>
                <p className="text-xs" style={{ color: "#5a6578" }}>
                  All user requests matching your filter will appear here.
                </p>
              </div>
            ) : (
              tickets.map((t) => {
                const isSelected = selectedTicket?.id === t.id;
                const st = getStatusBadgeStyle(t.status);
                const pr = getPriorityStyle(t.priority);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => openTicket(t.id)}
                    className="w-full text-left p-4 transition block"
                    style={{
                      background: isSelected
                        ? "#fdf8f0"
                        : t.unread_by_admin
                        ? "#fff8f2"
                        : "#ffffff",
                      borderLeft: isSelected
                        ? "3px solid #2563eb"
                        : t.unread_by_admin
                        ? "3px solid #f27a2e"
                        : "3px solid transparent",
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {t.unread_by_admin && (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ background: "#f27a2e" }}
                            title="Unread by admin"
                          />
                        )}
                        <span className="text-sm font-bold truncate" style={{ color: "#1d293f" }}>
                          {t.subject}
                        </span>
                      </div>
                      <span
                        className="text-[10.5px] font-bold px-2 py-0.5 rounded-full shrink-0"
                        style={{
                          background: st.bg,
                          color: st.color,
                          border: `1px solid ${st.border}`,
                        }}
                      >
                        {st.label}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-xs flex-wrap" style={{ color: "#5a6578" }}>
                      <span className="font-semibold text-[#1d293f]">{t.user_full_name}</span>
                      <span className="truncate max-w-[160px]">{t.user_email}</span>
                      <span
                        className="px-1.5 py-0.2 rounded text-[10px] font-bold uppercase"
                        style={{ background: "#eef4ff", color: "#2563eb" }}
                      >
                        {t.user_tier}
                      </span>
                    </div>

                    {t.last_message_preview && (
                      <p className="text-xs mt-1.5 line-clamp-2 leading-relaxed" style={{ color: "#5a6578" }}>
                        {t.last_sender_role === "admin" && (
                          <strong style={{ color: "#15803d" }}>You: </strong>
                        )}
                        {t.last_message_preview}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]" style={{ color: "#5a6578" }}>
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2 py-0.5 rounded-md font-medium"
                          style={{ background: "#f8f3eb", color: "#1d293f" }}
                        >
                          {CATEGORY_LABELS[t.category] || t.category}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold" style={{ color: pr.color }}>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: pr.dot }} />
                          {pr.label}
                        </span>
                      </div>
                      <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: "10.5px" }}>
                        {formatTimeAgo(t.last_message_at)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANE: TICKET INSPECTOR & SOLUTION COMPOSER (7 cols) */}
        <div
          className="lg:col-span-7 rounded-[20px] overflow-hidden shadow-sm"
          style={{
            background: "#ffffff",
            border: "1px solid rgba(29, 41, 63, 0.09)",
          }}
        >
          {loadingDetail ? (
            <div className="p-16 text-center space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#2563eb]" />
              <p className="text-xs font-medium" style={{ color: "#5a6578" }}>
                Loading ticket details...
              </p>
            </div>
          ) : !selectedTicket ? (
            <div className="p-16 text-center space-y-3">
              <div
                className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
                style={{ background: "#fdf8f0", color: "#c6510c", border: "1px solid rgba(242,122,46,0.25)" }}
              >
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3
                className="text-lg font-extrabold"
                style={{ color: "#1d293f", fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}
              >
                Select a Support Ticket
              </h3>
              <p className="text-xs max-w-sm mx-auto" style={{ color: "#5a6578" }}>
                Click any user request from the queue on the left to inspect the problem details, view customer info, and send your solution.
              </p>
            </div>
          ) : (
            <div className="flex flex-col">
              {/* Ticket Header + Admin Controls */}
              <div
                className="p-5 space-y-4"
                style={{
                  background: "linear-gradient(180deg, #fdf8f0 0%, #fffdf9 100%)",
                  borderBottom: "1px solid rgba(29, 41, 63, 0.09)",
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="text-[10.5px] font-bold px-2 py-0.5 rounded-md"
                        style={{
                          background: "#f8f3eb",
                          color: "#5a6578",
                          fontFamily: '"JetBrains Mono", monospace',
                          border: "1px solid rgba(29,41,63,0.1)",
                        }}
                      >
                        #{selectedTicket.id.slice(0, 8).toUpperCase()}
                      </span>
                      <span
                        className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                        style={{ background: "#fdece0", color: "#c6510c" }}
                      >
                        {CATEGORY_LABELS[selectedTicket.category] || selectedTicket.category}
                      </span>
                      <span className="text-[11px]" style={{ color: "#5a6578" }}>
                        Opened {formatTimestamp(selectedTicket.created_at)}
                      </span>
                    </div>
                    <h2
                      className="text-xl font-extrabold leading-snug"
                      style={{ color: "#1d293f", fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}
                    >
                      {selectedTicket.subject}
                    </h2>
                  </div>

                  {/* Admin Quick Status / Priority / Delete Controls */}
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <select
                      disabled={updatingMeta}
                      value={selectedTicket.status}
                      onChange={(e) => handleUpdateTicketMeta({ status: e.target.value })}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-bold outline-none"
                      style={{
                        background: "#ffffff",
                        border: "1px solid rgba(29, 41, 63, 0.16)",
                        color: "#1d293f",
                      }}
                      aria-label="Ticket status"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="answered">Answered</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>

                    <select
                      disabled={updatingMeta}
                      value={selectedTicket.priority}
                      onChange={(e) => handleUpdateTicketMeta({ priority: e.target.value })}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold outline-none"
                      style={{
                        background: "#ffffff",
                        border: "1px solid rgba(29, 41, 63, 0.16)",
                        color: "#1d293f",
                      }}
                      aria-label="Ticket priority"
                    >
                      <option value="low">Low</option>
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>

                    <button
                      type="button"
                      onClick={handleDeleteTicket}
                      title="Delete ticket"
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-300 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Customer Context Bar */}
                <div
                  className="rounded-xl p-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs"
                  style={{
                    background: "#ffffff",
                    border: "1px solid rgba(29, 41, 63, 0.09)",
                  }}
                >
                  <div className="flex items-center gap-1.5 font-bold" style={{ color: "#1d293f" }}>
                    <Mail className="w-3.5 h-3.5 text-[#2563eb]" />
                    <span>{selectedTicket.user_full_name}</span>
                    <span className="font-normal text-[#5a6578]">({selectedTicket.user_email})</span>
                  </div>

                  <span
                    className="px-2 py-0.5 rounded-full text-[10.5px] font-bold uppercase"
                    style={{ background: "#eef4ff", color: "#2563eb" }}
                  >
                    {selectedTicket.user_tier} Plan
                  </span>

                  {selectedTicket.user_whatsapp && (
                    <a
                      href={`https://wa.me/${cleanPhoneForWa(selectedTicket.user_whatsapp)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold hover:underline"
                      style={{ color: "#15803d" }}
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{selectedTicket.user_whatsapp}</span>
                    </a>
                  )}

                  {selectedTicket.project_name && (
                    <div className="inline-flex items-center gap-1 font-medium" style={{ color: "#1d293f" }}>
                      <Globe className="w-3.5 h-3.5 text-[#f27a2e]" />
                      <span>{selectedTicket.project_name}</span>
                      {selectedTicket.wp_base_url && (
                        <a
                          href={
                            /^https?:\/\//i.test(selectedTicket.wp_base_url)
                              ? selectedTicket.wp_base_url
                              : `https://${selectedTicket.wp_base_url}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#2563eb] hover:underline inline-flex items-center ml-0.5"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Conversation Thread */}
              <div
                className="p-5 space-y-4 max-h-[380px] overflow-y-auto"
                style={{ background: "#fdfaf4" }}
              >
                {messages.map((m) => {
                  const isAdmin = m.sender_role === "admin";
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isAdmin ? "items-end" : "items-start"}`}
                    >
                      <div
                        className="max-w-[88%] rounded-2xl p-4 shadow-xs"
                        style={
                          isAdmin
                            ? {
                                background: "#162033",
                                color: "#eef3fb",
                                border: "1px solid rgba(255,255,255,0.08)",
                              }
                            : {
                                background: "#ffffff",
                                color: "#1d293f",
                                border: "1px solid rgba(29, 41, 63, 0.11)",
                              }
                        }
                      >
                        <div className="flex items-center justify-between gap-4 mb-1.5">
                          <div className="flex items-center gap-1.5">
                            {isAdmin ? (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                                style={{ background: "rgba(22,163,74,0.22)", color: "#6ee7b7" }}
                              >
                                <ShieldCheck className="w-3 h-3" />
                                Admin Reply
                              </span>
                            ) : (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                                style={{ background: "#fdece0", color: "#c6510c" }}
                              >
                                User
                              </span>
                            )}
                            <span
                              className="text-xs font-bold"
                              style={{ color: isAdmin ? "#ffffff" : "#1d293f" }}
                            >
                              {m.sender_name}
                            </span>
                          </div>
                          <span
                            className="text-[10.5px]"
                            style={{
                              color: isAdmin ? "#93a6c0" : "#5a6578",
                              fontFamily: '"JetBrains Mono", monospace',
                            }}
                          >
                            {formatTimestamp(m.created_at)}
                          </span>
                        </div>
                        <div className="text-[13.5px] leading-relaxed whitespace-pre-wrap break-words">
                          {m.body}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={threadEndRef} />
              </div>

              {/* Admin Solution Reply Composer */}
              <form
                onSubmit={handleSendReply}
                className="p-4 sm:p-5 space-y-3"
                style={{
                  background: "#ffffff",
                  borderTop: "1px solid rgba(29, 41, 63, 0.09)",
                }}
              >
                {/* Quick Solution Templates */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-bold flex items-center gap-1" style={{ color: "#5a6578" }}>
                    <Sparkles className="w-3 h-3 text-[#f27a2e]" />
                    Quick Replies:
                  </span>
                  {QUICK_SOLUTIONS.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => setReplyText(tpl.body)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold transition hover:border-[#f27a2e]"
                      style={{
                        background: "#fdf8f0",
                        color: "#1d293f",
                        border: "1px solid rgba(29,41,63,0.12)",
                      }}
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a clear solution or follow-up response for the user..."
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition resize-y"
                  style={{
                    background: "#fdf8f0",
                    border: "1px solid rgba(29, 41, 63, 0.16)",
                    color: "#1d293f",
                  }}
                />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold" style={{ color: "#5a6578" }}>
                      After sending, set status:
                    </span>
                    <select
                      value={replyNextStatus}
                      onChange={(e) => setReplyNextStatus(e.target.value as any)}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold outline-none"
                      style={{
                        background: "#fdf8f0",
                        border: "1px solid rgba(29,41,63,0.16)",
                        color: "#1d293f",
                      }}
                    >
                      <option value="answered">Answered</option>
                      <option value="resolved">Resolved</option>
                      <option value="in_progress">In Progress</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={sendingReply || !replyText.trim()}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-50"
                    style={{
                      background: "#2563eb",
                      boxShadow: "0 8px 20px -8px rgba(37,99,235,0.65)",
                    }}
                  >
                    {sendingReply ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending Solution...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Solution Reply</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
