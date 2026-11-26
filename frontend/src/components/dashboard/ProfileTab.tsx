"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { apiFetch, UserProfile } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Mail,
  Shield,
  KeyRound,
  Calendar,
  Clock,
  Zap,
  Globe,
  Settings,
  CreditCard,
  ListTodo,
  ExternalLink,
  Copy,
  Check,
  Eye,
  EyeOff,
  Sparkles,
  Lock,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FileText,
} from "lucide-react";

interface ProfileDetailsResponse {
  user: UserProfile;
  settings?: {
    wp_base_url: string;
    wp_api_user: string;
    ai_provider: string;
    publish_posture: string;
    daily_quota: number;
    cron_schedule: string;
    cron_timezone: string;
    is_automation_enabled: boolean;
    last_run_at: string | null;
  } | null;
  stats?: {
    total_keywords: number;
    published_keywords: number;
    planned_keywords: number;
    in_progress_keywords: number;
  };
}

function getCleanDomain(url?: string): string {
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
      return `${diffHours} hours ago`;
    }
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 30) return `${diffDays} days ago`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) return `${diffMonths} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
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

export function ProfileTab() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<ProfileDetailsResponse | null>(null);

  // Edit Name State
  const [fullName, setFullName] = useState("");
  const [isUpdatingName, setIsUpdatingName] = useState(false);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [isUpdatingPass, setIsUpdatingPass] = useState(false);

  // Copy ID State
  const [copiedId, setCopiedId] = useState(false);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<ProfileDetailsResponse>("/api/auth/profile");
      setProfileData(data);
      if (data.user?.full_name) {
        setFullName(data.user.full_name);
      }
    } catch (err: any) {
      showToast(err.message || "Failed to load profile details", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.full_name) {
      setFullName(user.full_name);
    }
    loadProfile();
  }, [user]);

  const handleCopyUserId = () => {
    if (!user?.id) return;
    navigator.clipboard.writeText(user.id);
    setCopiedId(true);
    showToast("User ID copied to clipboard", "success");
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Save Name Handler
  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast("Full name cannot be empty", "error");
      return;
    }

    setIsUpdatingName(true);
    try {
      const res = await apiFetch<{ ok: boolean; message: string; user: UserProfile }>("/api/auth/profile", {
        method: "PUT",
        body: { full_name: fullName.trim() } as any,
      });

      showToast("Profile name updated successfully!", "success");
      await refreshUser();
      if (profileData && res.user) {
        setProfileData({ ...profileData, user: res.user });
      }
    } catch (err: any) {
      showToast(err.message || "Failed to update profile", "error");
    } finally {
      setIsUpdatingName(false);
    }
  };

  // Change Password Handler
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword) {
      showToast("Please enter your current password", "error");
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      showToast("New password must be at least 6 characters long", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }

    setIsUpdatingPass(true);
    try {
      await apiFetch("/api/auth/profile", {
        method: "PUT",
        body: {
          current_password: currentPassword,
          new_password: newPassword,
        } as any,
      });

      showToast("Password updated successfully!", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      showToast(err.message || "Failed to update password", "error");
    } finally {
      setIsUpdatingPass(false);
    }
  };

  const currentUser = profileData?.user || user;
  const settings = profileData?.settings;
  const stats = profileData?.stats;

  const quota = currentUser?.monthly_quota ?? 0;
  const used = currentUser?.used_this_month ?? 0;
  const quotaPercent = Math.min(100, Math.round((used / (quota || 1)) * 100));
  const isExpired = currentUser?.subscription_status === "expired";
  const siteDomain = getCleanDomain(settings?.wp_base_url);

  // Expiry date calculation
  let formattedReset = "";
  let daysLeftText = "";
  if (currentUser?.quota_resets_at) {
    try {
      const d = new Date(currentUser.quota_resets_at);
      if (!isNaN(d.getTime())) {
        formattedReset = d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
        const diffMs = d.getTime() - Date.now();
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        if (diffDays <= 0) {
          daysLeftText = "Expired";
        } else {
          daysLeftText = `${diffDays} days remaining`;
        }
      }
    } catch {}
  }

  const initial = (currentUser?.full_name || currentUser?.email || "U").charAt(0).toUpperCase();

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Top Profile Header Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl border border-slate-800">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-48 h-48 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left Avatar & Identity */}
          <div className="flex items-center space-x-4 sm:space-x-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-extrabold text-2xl sm:text-3xl flex items-center justify-center shadow-lg ring-4 ring-white/10 shrink-0">
              {initial}
            </div>
            <div>
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {currentUser?.full_name || "Account Profile"}
                </h1>
                {currentUser?.role === "admin" && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    <Shield className="w-3 h-3 mr-1 fill-amber-300" />
                    Platform Admin
                  </span>
                )}
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Verified
                </span>
              </div>

              <div className="flex items-center space-x-3 text-xs sm:text-sm text-slate-300 mt-1 flex-wrap gap-y-1">
                <span className="flex items-center space-x-1.5">
                  <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>{currentUser?.email}</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1.5 text-slate-400">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>Member since {formatFullDate(currentUser?.created_at).split(",")[0]}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Plan Badge & Quick Links */}
          <div className="flex flex-wrap md:flex-col items-start md:items-end gap-2.5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-white/10">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15">
              <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="text-xs font-bold uppercase tracking-wide text-white">
                {currentUser?.subscription_tier || "free"} Plan
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  isExpired
                    ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                    : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                }`}
              >
                {isExpired ? "Expired" : "Active"}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <Link
                href="/billing"
                className="text-xs font-semibold text-indigo-300 hover:text-white px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-center space-x-1.5"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Billing & Plans</span>
              </Link>
              <Link
                href="/settings"
                className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-center space-x-1.5"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Site Settings</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: 2 Columns on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Personal Info & Password Settings */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Personal Details */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-100">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Personal Information</h2>
                <p className="text-xs text-slate-500">Update your display name and review account identification.</p>
              </div>
            </div>

            <form onSubmit={handleUpdateName} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                <div className="flex items-center gap-2">
                  <Input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="text-sm font-medium"
                    required
                  />
                  <Button
                    type="submit"
                    disabled={isUpdatingName || fullName.trim() === (currentUser?.full_name || "")}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white shrink-0 font-bold"
                  >
                    {isUpdatingName ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>Save Name</span>
                    )}
                  </Button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Input
                    type="email"
                    value={currentUser?.email || ""}
                    disabled
                    className="bg-slate-50 text-slate-600 text-sm font-medium cursor-not-allowed pr-10"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Email address serves as your primary login identifier and cannot be modified directly.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Account Role</label>
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 flex items-center justify-between">
                    <span className="capitalize">{currentUser?.role === "admin" ? "Platform Administrator" : "Standard Tenant"}</span>
                    <Badge variant={currentUser?.role === "admin" ? "warning" : "outline"} className="text-[10px]">
                      {currentUser?.role || "user"}
                    </Badge>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tenant ID</label>
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs font-mono text-slate-600 flex items-center justify-between">
                    <span className="truncate max-w-[170px]">{currentUser?.id || "—"}</span>
                    <button
                      type="button"
                      onClick={handleCopyUserId}
                      className="text-slate-400 hover:text-indigo-600 p-0.5 rounded transition"
                      title="Copy User ID"
                    >
                      {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-2 text-[11px] text-slate-400 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
                <span>
                  Account created: <strong>{formatFullDate(currentUser?.created_at)}</strong>
                </span>
                <span>({formatRelativeTime(currentUser?.created_at)})</span>
              </div>
            </form>
          </div>

          {/* Card 2: Security & Password Management */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-100">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Security & Password</h2>
                <p className="text-xs text-slate-500">Change your password to keep your SaaS account secure.</p>
              </div>
            </div>

            <form onSubmit={handleUpdatePassword} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
                <div className="relative">
                  <Input
                    type={showCurrentPass ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter your current password"
                    className="pr-10 text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPass(!showCurrentPass)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition"
                  >
                    {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
                  <div className="relative">
                    <Input
                      type={showNewPass ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="pr-10 text-sm"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition"
                    >
                      {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="text-sm"
                    required
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 space-y-1">
                <span className="font-semibold text-slate-700">Security Guideline:</span>
                <p>Use a strong passphrase containing uppercase, lowercase, numbers, and symbols. Changing password updates your credentials across all active devices.</p>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={isUpdatingPass || !currentPassword || !newPassword}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold"
                >
                  {isUpdatingPass ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 mr-1.5" />
                      <span>Update Password</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column (5 cols): Subscription, Site, Telemetry */}
        <div className="lg:col-span-5 space-y-6">
          {/* Card 3: Subscription & Quota Usage */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <Zap className="w-5 h-5 fill-emerald-600" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Subscription & Quota</h2>
                  <p className="text-xs text-slate-500">Current billing cycle & article allowance.</p>
                </div>
              </div>
              <Link
                href="/billing"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
              >
                <span>Plans</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="mt-5 space-y-4">
              <div className="p-4 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 rounded-xl border border-indigo-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                    Active Plan
                  </span>
                  <Badge variant={currentUser?.subscription_tier === "agency" ? "default" : "info"} className="capitalize font-bold text-xs">
                    {currentUser?.subscription_tier || "free"} Plan
                  </Badge>
                </div>

                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-black text-slate-900">{quota}</span>
                  <span className="text-xs text-slate-500 font-medium">articles / 1-month cycle</span>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between text-xs font-mono font-medium text-slate-600">
                    <span>
                      {used} used ({quotaPercent}%)
                    </span>
                    <span className="text-slate-900 font-bold">{Math.max(0, quota - used)} remaining</span>
                  </div>
                  <div className="w-full bg-slate-200/80 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        quotaPercent >= 100
                          ? "bg-rose-500"
                          : quotaPercent >= 80
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                      }`}
                      style={{ width: `${quotaPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Expiry Details */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs space-y-2">
                <div className="flex items-center justify-between text-slate-700">
                  <span className="flex items-center space-x-1.5 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Cycle Expiry / Renewal:</span>
                  </span>
                  <strong className="text-slate-900">{formattedReset || "Monthly Rolling"}</strong>
                </div>

                <div className="flex items-center justify-between text-slate-700">
                  <span className="flex items-center space-x-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Cycle Status:</span>
                  </span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${
                      isExpired
                        ? "bg-rose-100 text-rose-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {isExpired ? "Expired" : daysLeftText || "Active"}
                  </span>
                </div>
              </div>

              <Link
                href="/billing"
                className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition"
              >
                <Zap className="w-3.5 h-3.5 fill-white" />
                <span>{isExpired ? "Renew Subscription" : "Upgrade Plan & Add Credits"}</span>
              </Link>
            </div>
          </div>

          {/* Card 4: Connected WordPress Site & Automation */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">WordPress & Automation</h2>
                  <p className="text-xs text-slate-500">Live integration & scheduled posting status.</p>
                </div>
              </div>
              <Link
                href="/settings"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
              >
                <span>Edit</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="mt-5 space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Connected Site:</span>
                  {siteDomain ? (
                    <a
                      href={settings?.wp_base_url?.startsWith("http") ? settings?.wp_base_url : `https://${settings?.wp_base_url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
                    >
                      <span>{siteDomain}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-slate-400 italic">Not connected</span>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">API Username:</span>
                  <span className="font-mono text-slate-800 font-semibold">{settings?.wp_api_user || "—"}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">AI Engine:</span>
                  <Badge variant="outline" className="text-[10px] capitalize font-semibold">
                    {settings?.ai_provider || "gemini"}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Publish Posture:</span>
                  <span className="font-semibold text-slate-700">
                    {settings?.publish_posture === "auto_publish" ? "Auto Publish Live" : "Draft in WP"}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                  <span className="text-slate-500 font-medium">Auto-Posting Cron:</span>
                  {settings?.is_automation_enabled ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      Active • {settings.daily_quota || 1}/day
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                      Paused / Off
                    </span>
                  )}
                </div>
              </div>

              {/* Keyword Stats summary */}
              {stats && (
                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="text-lg font-black text-slate-900">{stats.total_keywords}</div>
                    <div className="text-[10px] text-slate-500 font-medium">Total In Queue</div>
                  </div>
                  <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="text-lg font-black text-emerald-700">{stats.published_keywords}</div>
                    <div className="text-[10px] text-emerald-700 font-medium">Published Posts</div>
                  </div>
                  <div className="p-2.5 bg-indigo-50 rounded-xl border border-indigo-200">
                    <div className="text-lg font-black text-indigo-700">{stats.planned_keywords}</div>
                    <div className="text-[10px] text-indigo-700 font-medium">Planned Next</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
