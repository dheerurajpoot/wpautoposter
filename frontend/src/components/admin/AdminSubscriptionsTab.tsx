"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  apiFetch,
  AdminPaymentRecord,
  AdminPaymentsStats,
  UserProfile,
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
  CreditCard,
  Wallet,
  RefreshCw,
  Search,
  Check,
  X,
  ExternalLink,
  Copy,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  FileDown,
  Save,
  Eye,
  Trash2,
  Users,
  ShieldCheck,
  Receipt,
  Sparkles,
  BadgeCheck,
} from "lucide-react";

interface AdminPaymentsApiResponse {
  payments: AdminPaymentRecord[];
  stats: AdminPaymentsStats;
  subscribers: UserProfile[];
  users: Array<{
    id: string;
    email: string;
    full_name: string;
    subscription_tier: string;
    subscription_status: string;
  }>;
}

const PLAN_PRICES: Record<string, { inr: number; usdt: number }> = {
  starter: { inr: 999, usdt: 12 },
  pro: { inr: 2499, usdt: 29 },
  agency: { inr: 6999, usdt: 79 },
  free: { inr: 0, usdt: 0 },
};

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

function escapeCsvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function formatGatewayLabel(gateway?: string): string {
  if (gateway === "usdt_crypto") return "USDT Crypto";
  if (gateway === "payu") return "PayU";
  if (gateway === "manual_admin") return "Manual / Admin";
  return gateway || "Unknown";
}

function getExplorerLink(p: AdminPaymentRecord): string {
  if (p.explorer_url) return p.explorer_url;
  if (!p.crypto_tx_hash) return "#";
  if (p.crypto_network === "BEP20") return `https://bscscan.com/tx/${p.crypto_tx_hash}`;
  return `https://tronscan.org/#/transaction/${p.crypto_tx_hash}`;
}

export function AdminSubscriptionsTab() {
  const { showToast } = useToast();

  // Sub-tabs
  const [activeTab, setActiveTab] = useState<"transactions" | "pending" | "subscribers" | "wallets">("transactions");

  // Data
  const [payments, setPayments] = useState<AdminPaymentRecord[]>([]);
  const [stats, setStats] = useState<AdminPaymentsStats>({
    totalTransactions: 0,
    pendingCount: 0,
    pendingCryptoCount: 0,
    completedCount: 0,
    rejectedOrFailedCount: 0,
    totalRevenueINR: 0,
    totalRevenueUSDT: 0,
    activeSubscribersCount: 0,
    expiredSubscribersCount: 0,
  });
  const [subscribers, setSubscribers] = useState<UserProfile[]>([]);
  const [users, setUsers] = useState<AdminPaymentsApiResponse["users"]>([]);
  const [loading, setLoading] = useState(true);

  // Filters for All Transactions
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [gatewayFilter, setGatewayFilter] = useState("all");
  const [subscriberSearch, setSubscriberSearch] = useState("");

  // Deposit Wallets state
  const [trc20Address, setTrc20Address] = useState("");
  const [bep20Address, setBep20Address] = useState("");
  const [savingWallets, setSavingWallets] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Inspect Payment Modal
  const [inspectedPayment, setInspectedPayment] = useState<AdminPaymentRecord | null>(null);

  // Approve / Reject Modal with Notes
  const [verifyModal, setVerifyModal] = useState<{
    payment: AdminPaymentRecord;
    mode: "approve" | "reject";
  } | null>(null);
  const [verifyNotes, setVerifyNotes] = useState("");
  const [verifying, setVerifying] = useState(false);

  // Record Manual Payment / Grant Subscription Modal
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [savingManual, setSavingManual] = useState(false);
  const [manualForm, setManualForm] = useState({
    userId: "",
    tier: "pro",
    currency: "INR",
    amount: "2499",
    gateway: "manual_admin" as "manual_admin" | "usdt_crypto" | "payu",
    cryptoNetwork: "TRC20",
    reference: "",
    bonusQuota: "0",
    notes: "",
  });

  const loadPaymentsData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<AdminPaymentsApiResponse>("/api/admin/payments?limit=500");
      setPayments(data.payments || []);
      if (data.stats) setStats(data.stats);
      setSubscribers(data.subscribers || []);
      setUsers(data.users || []);
    } catch (err: any) {
      showToast(err.message || "Failed to load transactions & subscriptions", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const loadWallets = useCallback(async () => {
    try {
      const data = await apiFetch<any>("/api/admin/crypto/wallets");
      if (data) {
        setTrc20Address(data.trc20Address || "");
        setBep20Address(data.bep20Address || "");
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadPaymentsData();
    loadWallets();
  }, [loadPaymentsData, loadWallets]);

  const copyText = (text: string, key: string, label = "Copied to clipboard") => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(label, "info");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Pending approvals subset
  const pendingPayments = useMemo(
    () => payments.filter((p) => p.status === "pending"),
    [payments]
  );

  // Filtered all transactions
  const filteredTransactions = useMemo(() => {
    return payments.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (gatewayFilter !== "all" && p.gateway !== gatewayFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const hay = [
          p.user_email,
          p.user_full_name,
          p.tier_requested,
          p.gateway,
          p.currency,
          p.payu_txnid,
          p.payu_mihpayid,
          p.crypto_tx_hash,
          p.crypto_wallet_sent_from,
          p.crypto_network,
          p.admin_verification_notes,
          String(p.amount),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [payments, statusFilter, gatewayFilter, searchQuery]);

  // Filtered subscribers
  const filteredSubscribers = useMemo(() => {
    if (!subscriberSearch.trim()) return subscribers;
    const q = subscriberSearch.toLowerCase().trim();
    return subscribers.filter(
      (u) =>
        (u.email || "").toLowerCase().includes(q) ||
        (u.full_name || "").toLowerCase().includes(q) ||
        (u.subscription_tier || "").toLowerCase().includes(q)
    );
  }, [subscribers, subscriberSearch]);

  // Open Approve/Reject Modal
  const openVerifyModal = (payment: AdminPaymentRecord, mode: "approve" | "reject") => {
    setVerifyModal({ payment, mode });
    setVerifyNotes(
      mode === "approve"
        ? payment.gateway === "usdt_crypto"
          ? "Verified on blockchain explorer"
          : "Payment verified & approved by admin"
        : "Invalid or unverified transaction receipt"
    );
  };

  const handleConfirmVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyModal) return;
    setVerifying(true);
    try {
      const endpoint =
        verifyModal.mode === "approve"
          ? `/api/admin/payments/${verifyModal.payment.id}/approve`
          : `/api/admin/payments/${verifyModal.payment.id}/reject`;

      await apiFetch(endpoint, {
        method: "POST",
        body: { notes: verifyNotes.trim() } as any,
      });

      showToast(
        verifyModal.mode === "approve"
          ? `Approved! ${verifyModal.payment.user_email} upgraded to ${verifyModal.payment.tier_requested}.`
          : "Transaction rejected.",
        verifyModal.mode === "approve" ? "success" : "info"
      );
      setVerifyModal(null);
      setInspectedPayment(null);
      await loadPaymentsData();
    } catch (err: any) {
      showToast(err.message || "Action failed", "error");
    } finally {
      setVerifying(false);
    }
  };

  // Delete Payment Record
  const handleDeletePayment = async (p: AdminPaymentRecord) => {
    if (
      !confirm(
        `Delete this ${p.status} transaction (${p.currency} ${p.amount} for ${p.user_email})? This removes the ledger record only.`
      )
    ) {
      return;
    }
    try {
      await apiFetch(`/api/admin/payments/${p.id}`, { method: "DELETE" });
      showToast("Transaction record deleted.", "success");
      setInspectedPayment(null);
      await loadPaymentsData();
    } catch (err: any) {
      showToast(err.message || "Failed to delete transaction", "error");
    }
  };

  // Open Record Manual Payment Modal (optionally pre-filled for a subscriber)
  const openManualModal = (prefillUserId?: string, prefillTier?: string) => {
    const targetTier = prefillTier && PLAN_PRICES[prefillTier] ? prefillTier : "pro";
    setManualForm({
      userId: prefillUserId || users[0]?.id || "",
      tier: targetTier,
      currency: "INR",
      amount: String(PLAN_PRICES[targetTier]?.inr ?? 2499),
      gateway: "manual_admin",
      cryptoNetwork: "TRC20",
      reference: "",
      bonusQuota: "0",
      notes: "",
    });
    setIsManualOpen(true);
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualForm.userId) {
      showToast("Please select a user", "error");
      return;
    }
    setSavingManual(true);
    try {
      const res = await apiFetch<{ ok: boolean; message: string }>("/api/admin/payments/manual", {
        method: "POST",
        body: {
          userId: manualForm.userId,
          tier: manualForm.tier,
          amount: Number(manualForm.amount) || 0,
          currency: manualForm.currency,
          gateway: manualForm.gateway,
          cryptoNetwork: manualForm.cryptoNetwork,
          reference: manualForm.reference.trim() || undefined,
          bonusQuota: Number(manualForm.bonusQuota) || 0,
          notes: manualForm.notes.trim() || undefined,
        } as any,
      });
      showToast(res.message || "Manual subscription activated!", "success");
      setIsManualOpen(false);
      await loadPaymentsData();
    } catch (err: any) {
      showToast(err.message || "Failed to record payment", "error");
    } finally {
      setSavingManual(false);
    }
  };

  // Save Deposit Wallets
  const handleSaveWallets = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingWallets(true);
    try {
      await apiFetch("/api/admin/crypto/wallets", {
        method: "POST",
        body: {
          trc20Address: trc20Address.trim(),
          bep20Address: bep20Address.trim(),
        } as any,
      });
      showToast("Subscription deposit wallet addresses updated!", "success");
      await loadWallets();
    } catch (err: any) {
      showToast(err.message || "Failed to update wallet addresses", "error");
    } finally {
      setSavingWallets(false);
    }
  };

  // Export Transactions CSV
  const handleExportCsv = () => {
    const headers = [
      "Date",
      "User Name",
      "User Email",
      "Plan Tier",
      "Amount",
      "Currency",
      "Gateway",
      "Status",
      "Reference / TXID",
      "Crypto Network",
      "Admin Notes",
      "Verified At",
    ];
    const rows = [headers.join(",")];
    for (const p of filteredTransactions) {
      rows.push(
        [
          escapeCsvCell(p.created_at),
          escapeCsvCell(p.user_full_name),
          escapeCsvCell(p.user_email),
          escapeCsvCell(p.tier_requested),
          escapeCsvCell(p.amount),
          escapeCsvCell(p.currency),
          escapeCsvCell(p.gateway),
          escapeCsvCell(p.status),
          escapeCsvCell(p.crypto_tx_hash || p.payu_mihpayid || p.payu_txnid || ""),
          escapeCsvCell(p.crypto_network || ""),
          escapeCsvCell(p.admin_verification_notes || ""),
          escapeCsvCell(p.verified_at || ""),
        ].join(",")
      );
    }
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `subscriptions_transactions_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* ── HEADER & ACTIONS ─────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start space-x-3">
          <div className="p-2.5 bg-gradient-to-br from-emerald-600 to-teal-600 text-white rounded-xl shadow-md shadow-emerald-600/20 shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center flex-wrap gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Subscriptions &amp; Transactions
              </h1>
              {stats.pendingCount > 0 && (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold border border-amber-300">
                  {stats.pendingCount} Pending Approval{stats.pendingCount > 1 ? "s" : ""}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Review all PayU, USDT Crypto, and manual transactions, approve pending subscriptions, manage active plans, and configure receiving wallets.
            </p>
          </div>
        </div>

        <div className="w-full sm:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <Button
            onClick={() => openManualModal()}
            className="col-span-2 sm:col-span-1 w-full sm:w-auto justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-9 px-3.5 shadow-sm flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Record Payment / Grant Plan</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={filteredTransactions.length === 0}
            className="w-full sm:w-auto justify-center h-9 text-xs border-slate-300 text-slate-700"
          >
            <FileDown className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
            <span>Export CSV</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              loadPaymentsData();
              loadWallets();
            }}
            className="w-full sm:w-auto justify-center h-9 text-xs border-slate-300 text-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* ── BILLING KPI SUMMARY CARDS ────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-500">
            <span className="truncate">Realized Revenue</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
              <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1.5 sm:mt-2 truncate">
            ₹{stats.totalRevenueINR.toLocaleString()}
          </div>
          <div className="text-[11px] sm:text-xs font-semibold text-emerald-700 mt-1 truncate">
            + ${stats.totalRevenueUSDT.toLocaleString()} USDT
          </div>
        </div>

        <button
          onClick={() => setActiveTab("pending")}
          className={`text-left p-3.5 sm:p-5 rounded-2xl border shadow-xs transition ${
            stats.pendingCount > 0
              ? "bg-amber-50/70 border-amber-300 hover:border-amber-400"
              : "bg-white border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs font-semibold text-amber-800">
            <span className="truncate">Pending Approvals</span>
            <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700 shrink-0">
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1.5 sm:mt-2">{stats.pendingCount}</div>
          <div className="text-[11px] sm:text-xs text-slate-500 mt-1 truncate">
            {stats.pendingCryptoCount > 0
              ? `${stats.pendingCryptoCount} USDT pending`
              : "All reviewed"}
          </div>
        </button>

        <button
          onClick={() => {
            setActiveTab("transactions");
            setStatusFilter("all");
          }}
          className="text-left bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 hover:border-slate-300 shadow-xs transition"
        >
          <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-500">
            <span className="truncate">All Transactions</span>
            <div className="p-1.5 rounded-lg bg-sky-50 text-sky-600 shrink-0">
              <Receipt className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1.5 sm:mt-2">{stats.totalTransactions}</div>
          <div className="text-[11px] sm:text-xs text-slate-500 mt-1 truncate">
            <span className="text-emerald-700 font-semibold">{stats.completedCount} ok</span>
            {" · "}
            <span>{stats.rejectedOrFailedCount} failed</span>
          </div>
        </button>

        <button
          onClick={() => setActiveTab("subscribers")}
          className="text-left bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200 hover:border-emerald-300 shadow-xs transition"
        >
          <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs font-semibold text-emerald-700">
            <span className="truncate">Paid Subscribers</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
              <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-700 mt-1.5 sm:mt-2">{stats.activeSubscribersCount}</div>
          <div className="text-[11px] sm:text-xs text-slate-500 mt-1 truncate">
            {stats.expiredSubscribersCount > 0 ? (
              <span className="text-rose-600 font-semibold">{stats.expiredSubscribersCount} expired plans</span>
            ) : (
              <span>All paid plans active</span>
            )}
          </div>
        </button>
      </div>

      {/* ── SUB-NAVIGATION TABS ──────────────────────────────────────── */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-200 pb-3">
        {[
          { id: "transactions", label: "All Transactions", count: stats.totalTransactions, icon: Receipt },
          { id: "pending", label: "Pending Approvals", count: stats.pendingCount, icon: BadgeCheck, highlight: stats.pendingCount > 0 },
          { id: "subscribers", label: "Active Subscribers", count: subscribers.length, icon: Users },
          { id: "wallets", label: "USDT Deposit Wallets", icon: Wallet },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                isActive
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : tab.highlight
                      ? "bg-amber-500 text-slate-950"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: ALL TRANSACTIONS LEDGER                                    */}
      {/* ================================================================= */}
      {activeTab === "transactions" && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search email, name, TXID, PayU order ID, plan, or notes..."
                className="pl-9 h-9 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={gatewayFilter}
                onChange={(e) => setGatewayFilter(e.target.value)}
                className="h-9 px-3 text-xs border border-input rounded-lg bg-background"
              >
                <option value="all">All Gateways</option>
                <option value="usdt_crypto">USDT Crypto</option>
                <option value="payu">PayU (INR)</option>
                <option value="manual_admin">Manual / Admin</option>
              </select>

              <div className="flex items-center gap-1 overflow-x-auto">
                {[
                  { id: "all", label: "All" },
                  { id: "pending", label: "Pending" },
                  { id: "completed", label: "Completed" },
                  { id: "rejected", label: "Rejected" },
                  { id: "failed", label: "Failed" },
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setStatusFilter(st.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                      statusFilter === st.id
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Transactions Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80">
                  <TableHead className="font-bold text-slate-700 text-xs">User / Tenant</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs">Plan &amp; Amount</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs">Gateway &amp; Reference</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs">Status</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs">Date</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs text-right pr-5">Admin Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-slate-400">
                      <RefreshCw className="w-5 h-5 animate-spin text-emerald-600 mx-auto mb-2" />
                      <span className="text-xs">Loading platform transactions...</span>
                    </TableCell>
                  </TableRow>
                ) : filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-slate-400 text-xs">
                      No transactions match your current filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransactions.map((p) => {
                    const refCode = p.crypto_tx_hash || p.payu_mihpayid || p.payu_txnid || "";
                    return (
                      <TableRow key={p.id} className="hover:bg-slate-50/80 transition text-xs">
                        {/* User */}
                        <TableCell className="py-3.5">
                          <div className="font-bold text-slate-900 truncate max-w-[170px]">
                            {p.user_full_name || "User"}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 truncate max-w-[190px]">
                            {p.user_email}
                          </div>
                        </TableCell>

                        {/* Plan & Amount */}
                        <TableCell className="py-3.5 whitespace-nowrap">
                          <div className="font-extrabold text-slate-900">
                            {p.currency === "INR" ? `₹${Number(p.amount).toLocaleString()}` : `$${Number(p.amount).toLocaleString()} ${p.currency}`}
                          </div>
                          <div className="mt-0.5">
                            <Badge variant="outline" className="capitalize text-[10px] font-bold">
                              {p.tier_requested} Plan
                            </Badge>
                          </div>
                        </TableCell>

                        {/* Gateway & Reference */}
                        <TableCell className="py-3.5 max-w-[230px]">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                p.gateway === "usdt_crypto"
                                  ? "bg-amber-100 text-amber-900"
                                  : p.gateway === "payu"
                                  ? "bg-sky-100 text-sky-800"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {formatGatewayLabel(p.gateway)}
                            </span>
                            {p.gateway === "usdt_crypto" && p.crypto_network && (
                              <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                {p.crypto_network}
                              </span>
                            )}
                          </div>

                          {refCode ? (
                            <div className="flex items-center gap-1 mt-1 font-mono text-[11px] text-slate-600">
                              {p.gateway === "usdt_crypto" && p.crypto_tx_hash ? (
                                <a
                                  href={getExplorerLink(p)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-emerald-700 hover:underline inline-flex items-center gap-1 truncate max-w-[160px]"
                                  title={p.crypto_tx_hash}
                                >
                                  <span className="truncate">{p.crypto_tx_hash}</span>
                                  <ExternalLink className="w-3 h-3 shrink-0" />
                                </a>
                              ) : (
                                <span className="truncate max-w-[160px]" title={refCode}>
                                  {refCode}
                                </span>
                              )}
                              <button
                                onClick={() => copyText(refCode, p.id, "Reference copied")}
                                className="text-slate-400 hover:text-emerald-600 p-0.5"
                                title="Copy reference"
                              >
                                {copiedKey === p.id ? (
                                  <Check className="w-3 h-3 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          ) : (
                            <div className="text-[11px] text-slate-400 mt-1">No reference ID</div>
                          )}
                        </TableCell>

                        {/* Status */}
                        <TableCell className="py-3.5 whitespace-nowrap">
                          {p.status === "completed" && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              Completed
                            </span>
                          )}
                          {p.status === "pending" && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              <Clock className="w-3 h-3" />
                              Pending
                            </span>
                          )}
                          {p.status === "rejected" && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                              <X className="w-3 h-3" />
                              Rejected
                            </span>
                          )}
                          {p.status === "failed" && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              <AlertCircle className="w-3 h-3" />
                              Failed
                            </span>
                          )}
                        </TableCell>

                        {/* Date */}
                        <TableCell className="py-3.5 whitespace-nowrap text-slate-600 text-[11px]">
                          <div className="font-medium text-slate-800">{formatFullDate(p.created_at)}</div>
                          {p.verified_at && (
                            <div className="text-[10px] text-emerald-700">Verified: {formatFullDate(p.verified_at)}</div>
                          )}
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="py-3.5 text-right whitespace-nowrap pr-4">
                          <div className="inline-flex items-center gap-1">
                            {p.status === "pending" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => openVerifyModal(p, "approve")}
                                  className="h-7 px-2 text-xs text-emerald-700 border-emerald-200 hover:bg-emerald-50 font-semibold"
                                  title="Approve & Activate Plan"
                                >
                                  <Check className="w-3 h-3 mr-1" />
                                  <span>Approve</span>
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => openVerifyModal(p, "reject")}
                                  className="h-7 px-2 text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
                                  title="Reject Payment"
                                >
                                  <X className="w-3 h-3" />
                                </Button>
                              </>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setInspectedPayment(p)}
                              className="h-7 px-2 text-xs text-slate-600 hover:text-emerald-700"
                              title="Inspect transaction details"
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDeletePayment(p)}
                              className="h-7 px-2 text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
                              title="Delete transaction record"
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
      {/* TAB 2: PENDING APPROVALS QUEUE (CRYPTO & MANUAL)                  */}
      {/* ================================================================= */}
      {activeTab === "pending" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Pending Payment Verification Queue</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Verify blockchain TXIDs or pending orders and approve to activate user plans immediately.
              </p>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/80">
                <TableHead className="font-bold text-slate-700 text-xs">User</TableHead>
                <TableHead className="font-bold text-slate-700 text-xs">Plan</TableHead>
                <TableHead className="font-bold text-slate-700 text-xs">Amount</TableHead>
                <TableHead className="font-bold text-slate-700 text-xs">Gateway / Network</TableHead>
                <TableHead className="font-bold text-slate-700 text-xs">TXID / Reference</TableHead>
                <TableHead className="font-bold text-slate-700 text-xs">Submitted</TableHead>
                <TableHead className="font-bold text-slate-700 text-xs text-right pr-5">Verification</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin text-emerald-600 mx-auto mb-2" />
                    <span className="text-xs">Loading pending requests...</span>
                  </TableCell>
                </TableRow>
              ) : pendingPayments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-slate-400">
                    <CheckCircle2 className="w-7 h-7 text-emerald-500 mx-auto mb-2" />
                    <div className="text-sm font-bold text-slate-700">All Caught Up!</div>
                    <div className="text-xs mt-0.5">No pending crypto or subscription approvals right now.</div>
                  </TableCell>
                </TableRow>
              ) : (
                pendingPayments.map((p) => (
                  <TableRow key={p.id} className="text-xs hover:bg-amber-50/30">
                    <TableCell className="py-3.5">
                      <div className="font-bold text-slate-900">{p.user_full_name}</div>
                      <div className="font-mono text-[11px] text-slate-500">{p.user_email}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize font-bold text-[11px]">
                        {p.tier_requested}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-extrabold text-slate-900">
                      {p.currency === "INR" ? `₹${p.amount}` : `$${p.amount} ${p.currency}`}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-mono text-[10px]">
                        {formatGatewayLabel(p.gateway)} {p.crypto_network ? `(${p.crypto_network})` : ""}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {p.crypto_tx_hash ? (
                        <a
                          href={getExplorerLink(p)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-700 hover:underline inline-flex items-center gap-1"
                          title={p.crypto_tx_hash}
                        >
                          <span className="truncate max-w-[150px]">{p.crypto_tx_hash}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-slate-500">{p.payu_txnid || "—"}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-[11px] text-slate-500 whitespace-nowrap">
                      {formatFullDate(p.created_at)}
                    </TableCell>
                    <TableCell className="text-right space-x-1.5 pr-4 whitespace-nowrap">
                      <Button
                        size="sm"
                        onClick={() => openVerifyModal(p, "approve")}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-7 px-3 font-semibold"
                      >
                        <Check className="w-3 h-3 mr-1" />
                        <span>Approve</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openVerifyModal(p, "reject")}
                        className="text-rose-600 hover:bg-rose-50 border-rose-200 text-xs h-7 px-2.5"
                      >
                        <X className="w-3 h-3 mr-1" />
                        <span>Reject</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: ACTIVE & EXPIRED SUBSCRIBERS                               */}
      {/* ================================================================= */}
      {activeTab === "subscribers" && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <Input
                type="text"
                value={subscriberSearch}
                onChange={(e) => setSubscriberSearch(e.target.value)}
                placeholder="Search paid or expired subscribers by name, email, or plan..."
                className="pl-9 h-9 text-xs"
              />
            </div>
            <span className="text-xs text-slate-500 font-medium">
              {filteredSubscribers.length} subscriber{filteredSubscribers.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80">
                  <TableHead className="font-bold text-slate-700 text-xs">Subscriber</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs">Plan &amp; Status</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs">Quota Usage</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs">Renewal / Expiry</TableHead>
                  <TableHead className="font-bold text-slate-700 text-xs text-right pr-5">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubscribers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-12 text-center text-slate-400 text-xs">
                      No paid or expired subscribers found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSubscribers.map((u) => {
                    const quota = u.monthly_quota || 1;
                    const used = u.used_this_month || 0;
                    const pct = Math.min(100, Math.round((used / quota) * 100));
                    const isExpired = u.subscription_status === "expired";

                    return (
                      <TableRow key={u.id} className="text-xs hover:bg-slate-50/80">
                        <TableCell className="py-3.5">
                          <div className="font-bold text-slate-900">{u.full_name || "User"}</div>
                          <div className="font-mono text-[11px] text-slate-500">{u.email}</div>
                        </TableCell>
                        <TableCell className="py-3.5">
                          <div className="flex items-center gap-1.5">
                            <Badge variant="outline" className="capitalize font-bold text-[10px]">
                              {u.subscription_tier}
                            </Badge>
                            {isExpired ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                                Expired
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                Active
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="py-3.5 min-w-[140px]">
                          <div className="flex justify-between font-mono text-[11px] mb-1">
                            <span className="font-bold text-slate-800">{used} / {quota}</span>
                            <span className="text-slate-400">{pct}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${pct >= 90 ? "bg-rose-500" : "bg-emerald-500"}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </TableCell>
                        <TableCell className="py-3.5 whitespace-nowrap text-slate-600 text-[11px]">
                          {formatFullDate(u.quota_resets_at)}
                        </TableCell>
                        <TableCell className="py-3.5 text-right pr-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openManualModal(u.id, u.subscription_tier)}
                            className="h-7 px-2.5 text-xs text-emerald-700 border-emerald-200 hover:bg-emerald-50 font-semibold"
                          >
                            <Sparkles className="w-3 h-3 mr-1" />
                            <span>Renew / Upgrade</span>
                          </Button>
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
      {/* TAB 4: OFFICIAL USDT DEPOSIT WALLETS                              */}
      {/* ================================================================= */}
      {activeTab === "wallets" && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 md:p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-200/60">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Official Subscription Receiving Wallets</h3>
              <p className="text-xs text-slate-500">
                These addresses are shown to users during checkout when they pay with USDT Crypto.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveWallets} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-xs text-slate-800">TRON Network (TRC-20)</span>
                    <Badge variant="success" className="text-[10px] py-0 px-2">Recommended</Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(trc20Address, "trc", "TRC-20 address copied!")}
                    className="text-xs text-slate-500 hover:text-emerald-700 flex items-center space-x-1"
                  >
                    {copiedKey === "trc" ? (
                      <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /><span className="text-emerald-600">Copied</span></>
                    ) : (
                      <><Copy className="w-3.5 h-3.5" /><span>Copy</span></>
                    )}
                  </button>
                </div>
                <Input
                  type="text"
                  required
                  value={trc20Address}
                  onChange={(e) => setTrc20Address(e.target.value)}
                  placeholder="e.g. TW1234567890abcdefghijklmnopqrstuvwxyz"
                  className="font-mono text-xs bg-white"
                />
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Fast transfer speeds with ~1-2 USDT network fee.
                </p>
              </div>

              <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-xs text-slate-800">BNB Smart Chain (BEP-20)</span>
                  <button
                    type="button"
                    onClick={() => copyText(bep20Address, "bep", "BEP-20 address copied!")}
                    className="text-xs text-slate-500 hover:text-emerald-700 flex items-center space-x-1"
                  >
                    {copiedKey === "bep" ? (
                      <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /><span className="text-emerald-600">Copied</span></>
                    ) : (
                      <><Copy className="w-3.5 h-3.5" /><span>Copy</span></>
                    )}
                  </button>
                </div>
                <Input
                  type="text"
                  required
                  value={bep20Address}
                  onChange={(e) => setBep20Address(e.target.value)}
                  placeholder="e.g. 0x1234567890abcdef1234567890abcdef12345678"
                  className="font-mono text-xs bg-white"
                />
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Low fees with ~0.5 USDT network fee.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">
                Saved changes update immediately for all subscribing users.
              </span>
              <Button
                type="submit"
                disabled={savingWallets}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4"
              >
                <Save className="w-3.5 h-3.5 mr-1.5" />
                <span>{savingWallets ? "Saving..." : "Save Wallet Addresses"}</span>
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* ── MODAL 1: APPROVE / REJECT PAYMENT WITH NOTES ─────────────── */}
      <Dialog open={Boolean(verifyModal)} onOpenChange={(o) => !o && setVerifyModal(null)}>
        <DialogContent onClose={() => setVerifyModal(null)}>
          {verifyModal && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <ShieldCheck
                    className={`w-5 h-5 ${
                      verifyModal.mode === "approve" ? "text-emerald-600" : "text-rose-600"
                    }`}
                  />
                  <span>
                    {verifyModal.mode === "approve" ? "Approve & Activate Subscription" : "Reject Transaction"}
                  </span>
                </DialogTitle>
                <DialogDescription>
                  {verifyModal.payment.user_email} · {verifyModal.payment.tier_requested.toUpperCase()} Plan ·{" "}
                  {verifyModal.payment.currency === "INR"
                    ? `₹${verifyModal.payment.amount}`
                    : `$${verifyModal.payment.amount} ${verifyModal.payment.currency}`}
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleConfirmVerify} className="space-y-4 mt-4">
                {verifyModal.payment.crypto_tx_hash && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Blockchain TXID</div>
                    <a
                      href={getExplorerLink(verifyModal.payment)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-emerald-700 hover:underline break-all inline-flex items-center gap-1"
                    >
                      <span>{verifyModal.payment.crypto_tx_hash}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Admin Verification Notes
                  </label>
                  <Textarea
                    rows={3}
                    value={verifyNotes}
                    onChange={(e) => setVerifyNotes(e.target.value)}
                    placeholder="Add internal notes or rejection reason..."
                    className="text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setVerifyModal(null)}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={verifying}
                    className={
                      verifyModal.mode === "approve"
                        ? "bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                        : "bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                    }
                  >
                    {verifying
                      ? "Processing..."
                      : verifyModal.mode === "approve"
                      ? "Confirm Approval & Upgrade User"
                      : "Confirm Rejection"}
                  </Button>
                </div>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ── MODAL 2: INSPECT TRANSACTION DETAILS ─────────────────────── */}
      <Dialog open={Boolean(inspectedPayment)} onOpenChange={(o) => !o && setInspectedPayment(null)} maxWidthClass="max-w-xl">
        <DialogContent onClose={() => setInspectedPayment(null)}>
          {inspectedPayment && (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle>Transaction Details</DialogTitle>
                <DialogDescription className="font-mono">
                  ID: {inspectedPayment.id}
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-400">User</div>
                  <div className="font-bold text-slate-900 mt-0.5">{inspectedPayment.user_full_name}</div>
                  <div className="font-mono text-[11px] text-slate-500 break-all">{inspectedPayment.user_email}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Plan &amp; Amount</div>
                  <div className="font-extrabold text-slate-900 mt-0.5">
                    {inspectedPayment.currency === "INR"
                      ? `₹${inspectedPayment.amount}`
                      : `$${inspectedPayment.amount} ${inspectedPayment.currency}`}
                  </div>
                  <div className="capitalize text-emerald-700 font-semibold">{inspectedPayment.tier_requested} Plan</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Gateway &amp; Status</div>
                  <div className="font-bold text-slate-900 mt-0.5">{formatGatewayLabel(inspectedPayment.gateway)}</div>
                  <div className="capitalize text-slate-600">{inspectedPayment.status}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Timestamps</div>
                  <div className="text-slate-800 mt-0.5">Created: {formatFullDate(inspectedPayment.created_at)}</div>
                  <div className="text-slate-500">Verified: {formatFullDate(inspectedPayment.verified_at)}</div>
                </div>
              </div>

              {(inspectedPayment.crypto_tx_hash || inspectedPayment.payu_txnid || inspectedPayment.payu_mihpayid) && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Payment References</div>
                  {inspectedPayment.crypto_tx_hash && (
                    <div>
                      <span className="text-slate-500">Crypto TXID ({inspectedPayment.crypto_network || "TRC20"}): </span>
                      <a
                        href={getExplorerLink(inspectedPayment)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-emerald-700 hover:underline break-all"
                      >
                        {inspectedPayment.crypto_tx_hash}
                      </a>
                    </div>
                  )}
                  {inspectedPayment.crypto_wallet_sent_from && (
                    <div>
                      <span className="text-slate-500">Sender Wallet: </span>
                      <span className="font-mono text-slate-800 break-all">{inspectedPayment.crypto_wallet_sent_from}</span>
                    </div>
                  )}
                  {inspectedPayment.payu_txnid && (
                    <div>
                      <span className="text-slate-500">PayU / Order Ref: </span>
                      <span className="font-mono text-slate-800">{inspectedPayment.payu_txnid}</span>
                    </div>
                  )}
                  {inspectedPayment.payu_mihpayid && (
                    <div>
                      <span className="text-slate-500">PayU MIHPayID: </span>
                      <span className="font-mono text-slate-800">{inspectedPayment.payu_mihpayid}</span>
                    </div>
                  )}
                </div>
              )}

              {inspectedPayment.admin_verification_notes && (
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950">
                  <div className="text-[10px] font-bold uppercase text-emerald-700 mb-0.5">Admin Notes</div>
                  <div>{inspectedPayment.admin_verification_notes}</div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDeletePayment(inspectedPayment)}
                  className="text-rose-600 border-rose-200 hover:bg-rose-50 text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                  <span>Delete Record</span>
                </Button>

                <div className="flex items-center gap-2">
                  {inspectedPayment.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openVerifyModal(inspectedPayment, "reject")}
                        className="text-rose-600 border-rose-200 hover:bg-rose-50 text-xs"
                      >
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => openVerifyModal(inspectedPayment, "approve")}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        Approve &amp; Activate
                      </Button>
                    </>
                  )}
                  <Button size="sm" variant="outline" onClick={() => setInspectedPayment(null)} className="text-xs">
                    Close
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ── MODAL 3: RECORD MANUAL PAYMENT & ACTIVATE SUBSCRIPTION ───── */}
      <Dialog open={isManualOpen} onOpenChange={setIsManualOpen} maxWidthClass="max-w-xl">
        <DialogContent onClose={() => setIsManualOpen(false)}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <span>Record Payment &amp; Activate Subscription</span>
            </DialogTitle>
            <DialogDescription>
              Log a direct UPI, bank transfer, cash, or USDT payment and immediately upgrade or renew the user&apos;s plan.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleManualSubmit} className="space-y-4 mt-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select User *</label>
              <select
                required
                value={manualForm.userId}
                onChange={(e) => setManualForm((p) => ({ ...p, userId: e.target.value }))}
                className="w-full h-9 px-3 text-xs border border-input rounded-md bg-background"
              >
                <option value="">Choose a user...</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.full_name ? `${u.full_name} (${u.email})` : u.email} — Current: {u.subscription_tier}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Tier *</label>
                <select
                  value={manualForm.tier}
                  onChange={(e) => {
                    const t = e.target.value;
                    const price = manualForm.currency === "INR" ? PLAN_PRICES[t]?.inr ?? 0 : PLAN_PRICES[t]?.usdt ?? 0;
                    setManualForm((p) => ({ ...p, tier: t, amount: String(price) }));
                  }}
                  className="w-full h-9 px-2.5 text-xs border border-input rounded-md bg-background"
                >
                  <option value="starter">Starter (30/mo)</option>
                  <option value="pro">Pro Publisher (100/mo)</option>
                  <option value="agency">Agency Scale (300/mo)</option>
                  <option value="free">Free (3/mo)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Currency</label>
                <select
                  value={manualForm.currency}
                  onChange={(e) => {
                    const c = e.target.value;
                    const price = c === "INR" ? PLAN_PRICES[manualForm.tier]?.inr ?? 0 : PLAN_PRICES[manualForm.tier]?.usdt ?? 0;
                    setManualForm((p) => ({ ...p, currency: c, amount: String(price) }));
                  }}
                  className="w-full h-9 px-2.5 text-xs border border-input rounded-md bg-background"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USDT">USDT ($)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Amount Paid</label>
                <Input
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={manualForm.amount}
                  onChange={(e) => setManualForm((p) => ({ ...p, amount: e.target.value }))}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={manualForm.gateway}
                  onChange={(e) => setManualForm((p) => ({ ...p, gateway: e.target.value as any }))}
                  className="w-full h-9 px-2.5 text-xs border border-input rounded-md bg-background"
                >
                  <option value="manual_admin">Manual / UPI / Bank Transfer</option>
                  <option value="usdt_crypto">USDT Crypto (Direct)</option>
                  <option value="payu">PayU</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bonus Articles (Optional)</label>
                <Input
                  type="number"
                  min={0}
                  value={manualForm.bonusQuota}
                  onChange={(e) => setManualForm((p) => ({ ...p, bonusQuota: e.target.value }))}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Transaction Reference / UTR / TXID (Optional)
              </label>
              <Input
                value={manualForm.reference}
                onChange={(e) => setManualForm((p) => ({ ...p, reference: e.target.value }))}
                placeholder="e.g. UPI UTR, Bank Ref, or Blockchain TX Hash"
                className="h-9 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Admin Notes</label>
              <Textarea
                rows={2}
                value={manualForm.notes}
                onChange={(e) => setManualForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="e.g. Paid via WhatsApp UPI QR, activated 1-month Pro plan"
                className="text-xs"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsManualOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={savingManual}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              >
                {savingManual ? "Activating..." : "Record & Activate Subscription"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
