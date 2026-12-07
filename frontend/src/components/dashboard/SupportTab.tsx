"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  apiFetch,
  SupportTicketRecord,
  SupportMessageRecord,
} from "@/lib/api";
import { useProject } from "@/context/project-context";
import { useToast } from "@/components/ui/toast";
import {
  LifeBuoy,
  Plus,
  Send,
  RefreshCw,
  CheckCircle2,
  Clock,
  MessageSquare,
  Globe,
  ShieldCheck,
  RotateCcw,
  Phone,
  ArrowLeft,
  Inbox,
  Sparkles,
} from "lucide-react";

const CATEGORIES = [
  { value: "wordpress", label: "WordPress Connection" },
  { value: "publishing", label: "Article Publishing & SEO" },
  { value: "billing", label: "Billing & Subscription" },
  { value: "account", label: "Account & Projects" },
  { value: "feature", label: "Feature Request" },
  { value: "general", label: "General Question" },
];

const PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

function getCategoryLabel(val: string): string {
  return CATEGORIES.find((c) => c.value === val)?.label || "General";
}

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

export function SupportTab() {
  const { projects, activeProject } = useProject();
  const { showToast } = useToast();

  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Right pane mode: "new" | "detail"
  const [viewMode, setViewMode] = useState<"new" | "detail">("new");
  const [selectedTicket, setSelectedTicket] = useState<SupportTicketRecord | null>(null);
  const [messages, setMessages] = useState<SupportMessageRecord[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // New Ticket Form
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("wordpress");
  const [priority, setPriority] = useState("normal");
  const [projectId, setProjectId] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Follow-up Reply Form
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!projectId && activeProject?.id) {
      setProjectId(activeProject.id);
    }
  }, [activeProject, projectId]);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ tickets: SupportTicketRecord[]; unreadCount: number }>(
        "/api/dashboard/support/tickets"
      );
      const list = res.tickets || [];
      setTickets(list);
      return list;
    } catch (err: any) {
      showToast(err.message || "Failed to load support tickets", "error");
      return [];
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const openTicket = useCallback(
    async (ticketId: string) => {
      setViewMode("detail");
      setLoadingDetail(true);
      try {
        const res = await apiFetch<{
          ticket: SupportTicketRecord;
          messages: SupportMessageRecord[];
        }>(`/api/dashboard/support/tickets/${ticketId}`);
        setSelectedTicket(res.ticket);
        setMessages(res.messages || []);
        setTickets((prev) =>
          prev.map((t) => (t.id === ticketId ? { ...t, unread_by_user: false, status: res.ticket.status } : t))
        );
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("support-updated"));
        }
      } catch (err: any) {
        showToast(err.message || "Failed to open support request", "error");
      } finally {
        setLoadingDetail(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadTickets().then((list) => {
      if (list && list.length > 0) {
        openTicket(list[0].id);
      } else {
        setViewMode("new");
      }
    });
  }, [loadTickets, openTicket]);

  useEffect(() => {
    if (viewMode === "detail" && messages.length > 0) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, viewMode]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !messageBody.trim()) {
      showToast("Please enter both a subject and a description of your issue.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{
        ok: boolean;
        ticket: SupportTicketRecord;
        messages: SupportMessageRecord[];
      }>("/api/dashboard/support/tickets", {
        method: "POST",
        body: {
          subject: subject.trim(),
          category,
          priority,
          projectId: projectId || null,
          message: messageBody.trim(),
        } as any,
      });

      showToast("Support request submitted! Our team will reply soon.", "success");
      setSubject("");
      setMessageBody("");
      await loadTickets();
      setSelectedTicket(res.ticket);
      setMessages(res.messages || []);
      setViewMode("detail");
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("support-updated"));
      }
    } catch (err: any) {
      showToast(err.message || "Failed to submit support request", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;

    setSendingReply(true);
    try {
      const res = await apiFetch<{
        ok: boolean;
        message: SupportMessageRecord;
        ticket: SupportTicketRecord;
      }>(`/api/dashboard/support/tickets/${selectedTicket.id}/messages`, {
        method: "POST",
        body: { body: replyText.trim() } as any,
      });

      setMessages((prev) => [...prev, res.message]);
      setSelectedTicket((prev) => (prev ? { ...prev, ...res.ticket } : res.ticket));
      setReplyText("");
      await loadTickets();
      showToast("Message sent to support team", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to send message", "error");
    } finally {
      setSendingReply(false);
    }
  };

  const handleToggleResolve = async (nextStatus: "resolved" | "open") => {
    if (!selectedTicket) return;
    setUpdatingStatus(true);
    try {
      const res = await apiFetch<{ ok: boolean; ticket: SupportTicketRecord }>(
        `/api/dashboard/support/tickets/${selectedTicket.id}/status`,
        {
          method: "PATCH",
          body: { status: nextStatus } as any,
        }
      );
      setSelectedTicket((prev) => (prev ? { ...prev, status: res.ticket.status } : res.ticket));
      setTickets((prev) =>
        prev.map((t) => (t.id === selectedTicket.id ? { ...t, status: res.ticket.status } : t))
      );
      showToast(
        nextStatus === "resolved" ? "Marked support request as resolved" : "Reopened support request",
        "success"
      );
    } catch (err: any) {
      showToast(err.message || "Could not update status", "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const filteredTickets = tickets.filter((t) => {
    if (filterStatus === "all") return true;
    if (filterStatus === "resolved") return t.status === "resolved" || t.status === "closed";
    if (filterStatus === "open") return t.status === "open" || t.status === "in_progress";
    return t.status === filterStatus;
  });

  const openCount = tickets.filter((t) => t.status === "open" || t.status === "in_progress").length;
  const answeredCount = tickets.filter((t) => t.status === "answered").length;
  const unreadCount = tickets.filter((t) => t.unread_by_user).length;

  return (
    <div
      className="max-w-6xl mx-auto space-y-6 pb-10"
      style={{ fontFamily: '"Instrument Sans", system-ui, -apple-system, sans-serif' }}
    >
      {/* ── TOP NAVY HEADER BANNER ───────────────────────────────────────── */}
      <div
        className="relative overflow-hidden rounded-[22px] p-6 sm:p-7 text-white shadow-lg"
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase"
              style={{
                background: "rgba(242, 122, 46, 0.18)",
                border: "1px solid rgba(242, 122, 46, 0.42)",
                color: "#ffba8c",
                fontFamily: '"JetBrains Mono", monospace',
              }}
            >
              <LifeBuoy className="w-3.5 h-3.5" />
              <span>WPAutoPoster Support Desk</span>
            </div>
            <h1
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
              style={{ fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}
            >
              Help &amp; Support Center
            </h1>
            <p className="text-sm text-[#c5d1e3] max-w-xl">
              Report any WordPress connection, publishing, or billing issue directly to our team and receive step-by-step solutions right here.
            </p>
          </div>

          <div className="w-full md:w-auto grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setViewMode("new");
                setSelectedTicket(null);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white transition hover:-translate-y-0.5 shadow-lg whitespace-nowrap"
              style={{
                background: "#2563eb",
                boxShadow: "0 10px 24px -10px rgba(37,99,235,0.75)",
              }}
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>New Request</span>
            </button>

            <a
              href="https://wa.me/917755089819"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-full text-xs font-semibold text-[#d1fae5] transition hover:bg-white/15 whitespace-nowrap"
              style={{
                background: "rgba(22, 163, 74, 0.18)",
                border: "1px solid rgba(110, 231, 183, 0.35)",
              }}
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>WhatsApp Help</span>
            </a>
          </div>
        </div>

        {/* Compact Status Summary Pills */}
        <div className="relative z-10 mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#d8e1ee]">
            <Inbox className="w-3.5 h-3.5 text-[#93c5fd]" />
            <strong>{tickets.length}</strong> Total Requests
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#ffba8c]">
            <Clock className="w-3.5 h-3.5" />
            <strong>{openCount}</strong> Open / In Progress
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#6ee7b7]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <strong>{answeredCount}</strong> Answered
          </span>
          {unreadCount > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f27a2e] text-white font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              {unreadCount} New Admin {unreadCount === 1 ? "Reply" : "Replies"}
            </span>
          )}
        </div>
      </div>

      {/* ── MAIN 2-PANE HELPDESK WORKSPACE ───────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT PANE: MY SUPPORT REQUESTS LIST (5 cols) */}
        <div
          className="lg:col-span-5 rounded-[20px] overflow-hidden shadow-sm"
          style={{
            background: "#ffffff",
            border: "1px solid rgba(29, 41, 63, 0.09)",
          }}
        >
          <div
            className="p-4 flex items-center justify-between gap-2"
            style={{
              background: "#fdf8f0",
              borderBottom: "1px solid rgba(29, 41, 63, 0.09)",
            }}
          >
            <div>
              <h2
                className="text-base font-extrabold"
                style={{ color: "#1d293f", fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}
              >
                My Support Requests
              </h2>
              <p className="text-xs" style={{ color: "#5a6578" }}>
                Select a conversation to view replies
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadTickets()}
              disabled={loading}
              className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#2563eb] hover:border-[#2563eb]/40 transition"
              title="Refresh requests"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          {/* Filter Pills */}
          <div
            className="px-4 py-2.5 flex items-center gap-1.5 overflow-x-auto"
            style={{ borderBottom: "1px solid rgba(29, 41, 63, 0.07)", background: "#fffdf9" }}
          >
            {[
              { id: "all", label: "All" },
              { id: "open", label: "Open" },
              { id: "answered", label: "Answered" },
              { id: "resolved", label: "Resolved" },
            ].map((tab) => {
              const active = filterStatus === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterStatus(tab.id)}
                  className="px-3 py-1 rounded-full text-xs font-semibold transition whitespace-nowrap"
                  style={
                    active
                      ? { background: "#162033", color: "#ffffff" }
                      : { background: "#f8f3eb", color: "#5a6578" }
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tickets List */}
          <div className="divide-y divide-slate-100 max-h-[580px] overflow-y-auto">
            {loading && tickets.length === 0 ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 rounded-xl bg-[#fdf8f0] animate-pulse" />
                ))}
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <div
                  className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
                  style={{ background: "#fdece0", color: "#c6510c" }}
                >
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold" style={{ color: "#1d293f" }}>
                    {tickets.length === 0 ? "No support requests yet" : "No requests in this filter"}
                  </p>
                  <p className="text-xs" style={{ color: "#5a6578" }}>
                    Need help with WordPress setup, SEO publishing, or billing? Raise a request anytime.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("new");
                    setSelectedTicket(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white transition"
                  style={{ background: "#2563eb" }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Raise Support Request</span>
                </button>
              </div>
            ) : (
              filteredTickets.map((t) => {
                const isSelected = viewMode === "detail" && selectedTicket?.id === t.id;
                const st = getStatusBadgeStyle(t.status);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => openTicket(t.id)}
                    className="w-full text-left p-4 transition block"
                    style={{
                      background: isSelected
                        ? "#fdf8f0"
                        : t.unread_by_user
                        ? "#fffaf5"
                        : "#ffffff",
                      borderLeft: isSelected
                        ? "3px solid #f27a2e"
                        : "3px solid transparent",
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {t.unread_by_user && (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ background: "#16a34a" }}
                            title="New reply from Support"
                          />
                        )}
                        <span
                          className="text-sm font-bold truncate"
                          style={{ color: "#1d293f" }}
                        >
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

                    {t.last_message_preview && (
                      <p
                        className="text-xs mt-1.5 line-clamp-2 leading-relaxed"
                        style={{ color: "#5a6578" }}
                      >
                        {t.last_sender_role === "admin" && (
                          <strong style={{ color: "#15803d" }}>Support: </strong>
                        )}
                        {t.last_message_preview}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]" style={{ color: "#5a6578" }}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="px-2 py-0.5 rounded-md font-medium"
                          style={{ background: "#f8f3eb", color: "#1d293f" }}
                        >
                          {getCategoryLabel(t.category)}
                        </span>
                        {t.project_name && (
                          <span className="inline-flex items-center gap-1 truncate max-w-[120px]">
                            <Globe className="w-3 h-3 text-[#2563eb]" />
                            <span className="truncate">{t.project_name}</span>
                          </span>
                        )}
                      </div>
                      <span
                        className="shrink-0"
                        style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: "10.5px" }}
                      >
                        {formatTimeAgo(t.last_message_at)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANE: NEW REQUEST FORM OR TICKET CONVERSATION (7 cols) */}
        <div
          className="lg:col-span-7 rounded-[20px] overflow-hidden shadow-sm"
          style={{
            background: "#ffffff",
            border: "1px solid rgba(29, 41, 63, 0.09)",
          }}
        >
          {viewMode === "new" ? (
            /* ── NEW SUPPORT REQUEST FORM ──────────────────────────────── */
            <div>
              <div
                className="p-5 sm:p-6 flex items-center justify-between gap-3"
                style={{
                  background: "linear-gradient(180deg, #fdf8f0 0%, #fffdf9 100%)",
                  borderBottom: "1px solid rgba(29, 41, 63, 0.09)",
                }}
              >
                <div>
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider mb-2"
                    style={{
                      background: "#fdece0",
                      color: "#c6510c",
                      fontFamily: '"JetBrains Mono", monospace',
                    }}
                  >
                    New Ticket
                  </span>
                  <h2
                    className="text-xl font-extrabold"
                    style={{ color: "#1d293f", fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}
                  >
                    Raise a Support Request
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: "#5a6578" }}>
                    Tell us what happened and our team will respond directly inside this portal.
                  </p>
                </div>
                {tickets.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openTicket(tickets[0].id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full border border-slate-200 bg-white hover:border-[#2563eb] hover:text-[#2563eb] transition"
                    style={{ color: "#1d293f" }}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>My Tickets</span>
                  </button>
                )}
              </div>

              <form onSubmit={handleCreateTicket} className="p-5 sm:p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={{ color: "#1d293f" }}>
                    Subject <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. WordPress REST API returning 401 error on my site"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition"
                    style={{
                      background: "#fdf8f0",
                      border: "1px solid rgba(29, 41, 63, 0.16)",
                      color: "#1d293f",
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1.5" style={{ color: "#1d293f" }}>
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition"
                      style={{
                        background: "#fdf8f0",
                        border: "1px solid rgba(29, 41, 63, 0.16)",
                        color: "#1d293f",
                      }}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1.5" style={{ color: "#1d293f" }}>
                      Priority
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition"
                      style={{
                        background: "#fdf8f0",
                        border: "1px solid rgba(29, 41, 63, 0.16)",
                        color: "#1d293f",
                      }}
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {projects.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold mb-1.5" style={{ color: "#1d293f" }}>
                      Related WordPress Site / Project <span className="font-normal text-[#5a6578]">(optional)</span>
                    </label>
                    <select
                      value={projectId}
                      onChange={(e) => setProjectId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition"
                      style={{
                        background: "#fdf8f0",
                        border: "1px solid rgba(29, 41, 63, 0.16)",
                        color: "#1d293f",
                      }}
                    >
                      <option value="">General Account (Not site-specific)</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} {p.wp_base_url ? `(${p.wp_base_url})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold mb-1.5" style={{ color: "#1d293f" }}>
                    Describe Your Problem <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={messageBody}
                    onChange={(e) => setMessageBody(e.target.value)}
                    placeholder="Share the exact issue, error message, keyword, or question so our team can give you the fastest solution..."
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition resize-y"
                    style={{
                      background: "#fdf8f0",
                      border: "1px solid rgba(29, 41, 63, 0.16)",
                      color: "#1d293f",
                    }}
                  />
                </div>

                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs" style={{ color: "#5a6578" }}>
                    Avg. response time under 12 hours · Solutions appear right in this thread.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
                    style={{
                      background: "#2563eb",
                      boxShadow: "0 8px 20px -8px rgba(37,99,235,0.65)",
                    }}
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Support Request</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          ) : loadingDetail ? (
            <div className="p-12 text-center space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#2563eb]" />
              <p className="text-xs font-medium" style={{ color: "#5a6578" }}>
                Loading conversation...
              </p>
            </div>
          ) : selectedTicket ? (
            /* ── CONVERSATION THREAD DETAIL ────────────────────────────── */
            <div className="flex flex-col h-full">
              {/* Ticket Header */}
              <div
                className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                style={{
                  background: "linear-gradient(180deg, #fdf8f0 0%, #fffdf9 100%)",
                  borderBottom: "1px solid rgba(29, 41, 63, 0.09)",
                }}
              >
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
                    {(() => {
                      const st = getStatusBadgeStyle(selectedTicket.status);
                      return (
                        <span
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                          style={{
                            background: st.bg,
                            color: st.color,
                            border: `1px solid ${st.border}`,
                          }}
                        >
                          {st.label}
                        </span>
                      );
                    })()}
                    {(() => {
                      const pr = getPriorityStyle(selectedTicket.priority);
                      return (
                        <span
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold"
                          style={{ color: pr.color }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: pr.dot }} />
                          {pr.label} Priority
                        </span>
                      );
                    })()}
                  </div>

                  <h2
                    className="text-lg font-extrabold leading-snug"
                    style={{ color: "#1d293f", fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}
                  >
                    {selectedTicket.subject}
                  </h2>

                  <div className="flex items-center gap-3 text-xs flex-wrap" style={{ color: "#5a6578" }}>
                    <span>{getCategoryLabel(selectedTicket.category)}</span>
                    {selectedTicket.project_name && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#1d293f]">
                          <Globe className="w-3.5 h-3.5 text-[#2563eb]" />
                          {selectedTicket.project_name}
                        </span>
                      </>
                    )}
                    <span>•</span>
                    <span>Created {formatTimestamp(selectedTicket.created_at)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {selectedTicket.status === "resolved" || selectedTicket.status === "closed" ? (
                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={() => handleToggleResolve("open")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-200 bg-white hover:border-[#2563eb] hover:text-[#2563eb] transition"
                      style={{ color: "#1d293f" }}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reopen</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={() => handleToggleResolve("resolved")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition"
                      style={{
                        background: "#eaf9ef",
                        color: "#15803d",
                        border: "1px solid #bbf7d0",
                      }}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Resolved</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Conversation Thread */}
              <div
                className="p-5 space-y-4 max-h-[420px] overflow-y-auto"
                style={{ background: "#fdfaf4" }}
              >
                {messages.map((m) => {
                  const isAdmin = m.sender_role === "admin";
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isAdmin ? "items-start" : "items-end"}`}
                    >
                      <div
                        className="max-w-[88%] rounded-2xl p-4 shadow-xs"
                        style={
                          isAdmin
                            ? {
                                background: "#ffffff",
                                border: "1px solid rgba(22, 163, 74, 0.3)",
                                boxShadow: "0 4px 16px -8px rgba(29,41,63,0.12)",
                              }
                            : {
                                background: "#eef4ff",
                                border: "1px solid rgba(37, 99, 235, 0.22)",
                              }
                        }
                      >
                        <div className="flex items-center justify-between gap-4 mb-1.5">
                          <div className="flex items-center gap-1.5">
                            {isAdmin && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                                style={{ background: "#162033", color: "#ffba8c" }}
                              >
                                <ShieldCheck className="w-3 h-3 text-[#6ee7b7]" />
                                Support Solution
                              </span>
                            )}
                            <span className="text-xs font-bold" style={{ color: "#1d293f" }}>
                              {isAdmin ? m.sender_name : "You"}
                            </span>
                          </div>
                          <span
                            className="text-[10.5px]"
                            style={{
                              color: "#5a6578",
                              fontFamily: '"JetBrains Mono", monospace',
                            }}
                          >
                            {formatTimestamp(m.created_at)}
                          </span>
                        </div>
                        <div
                          className="text-[13.5px] leading-relaxed whitespace-pre-wrap break-words"
                          style={{ color: "#1d293f" }}
                        >
                          {m.body}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={threadEndRef} />
              </div>

              {/* Follow-up Reply Composer */}
              <form
                onSubmit={handleSendReply}
                className="p-4 space-y-3"
                style={{
                  background: "#ffffff",
                  borderTop: "1px solid rgba(29, 41, 63, 0.09)",
                }}
              >
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a follow-up message or add more details..."
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition resize-none"
                  style={{
                    background: "#fdf8f0",
                    border: "1px solid rgba(29, 41, 63, 0.16)",
                    color: "#1d293f",
                  }}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px]" style={{ color: "#5a6578" }}>
                    Sending a reply notifies the admin support team immediately.
                  </span>
                  <button
                    type="submit"
                    disabled={sendingReply || !replyText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white transition disabled:opacity-50"
                    style={{ background: "#2563eb" }}
                  >
                    {sendingReply ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Reply</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
