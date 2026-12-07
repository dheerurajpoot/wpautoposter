"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { useProject } from "@/context/project-context";
import { apiFetch, ProjectRecord, UserProfile } from "@/lib/api";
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
  Lock,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Phone,
  FolderKanban,
  ArrowUpRight,
  Layers,
  Radio,
  Cpu,
  Plus,
  CheckCircle,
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

function getClickableUrl(url?: string): string {
  if (!url || !url.trim()) return "#";
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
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
      if (diffHours <= 0) {
        if (diffMins <= 1) return "Just now";
        return `${diffMins}m ago`;
      }
      return `${diffHours}h ago`;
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
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const {
    projects,
    activeProject,
    loading: projectsLoading,
    maxProjects,
    canCreateMore,
    selectProject,
    refreshProjects,
  } = useProject();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<ProfileDetailsResponse | null>(null);

  // Edit Profile State
  const [fullName, setFullName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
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
      if (data.user?.whatsapp_number !== undefined) {
        setWhatsappNumber(data.user.whatsapp_number || "");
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
    if (user?.whatsapp_number !== undefined) {
      setWhatsappNumber(user.whatsapp_number || "");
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

  const handleSwitchProject = (proj: ProjectRecord, redirectTo?: string) => {
    selectProject(proj.id, proj);
    if (redirectTo) {
      router.push(redirectTo);
    } else {
      showToast(`Switched active workspace to "${proj.name}"`, "success");
    }
  };

  // Save Profile (Name + WhatsApp) Handler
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
        body: {
          full_name: fullName.trim(),
          whatsapp_number: whatsappNumber.trim(),
        } as any,
      });

      showToast("Profile details updated successfully!", "success");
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

  // Derived Project & Site Telemetry
  const projectSummary = useMemo(() => {
    const connected = projects.filter((p) => Boolean(p.wp_base_url && p.wp_base_url.trim()));
    const autoActive = projects.filter((p) => Boolean(p.is_automation_enabled && p.wp_base_url?.trim()));
    const totalKeywords = projects.reduce((sum, p) => sum + (p.keywords_count || 0), 0);
    const totalPublished = projects.reduce((sum, p) => sum + (p.published_count || 0), 0);
    return {
      totalProjects: projects.length,
      connectedSitesCount: connected.length,
      activeCronCount: autoActive.length,
      totalKeywords: projects.length > 0 ? totalKeywords : stats?.total_keywords ?? 0,
      totalPublished: projects.length > 0 ? totalPublished : stats?.published_keywords ?? 0,
    };
  }, [projects, stats]);

  const projectSlotPercent = Math.min(100, Math.round((projectSummary.totalProjects / Math.max(1, maxProjects)) * 100));
  const remainingProjectSlots = Math.max(0, maxProjects - projectSummary.totalProjects);

  const quota = currentUser?.monthly_quota ?? 0;
  const used = currentUser?.used_this_month ?? 0;
  const quotaRemaining = Math.max(0, quota - used);
  const quotaPercent = Math.min(100, Math.round((used / (quota || 1)) * 100));
  const isExpired = currentUser?.subscription_status === "expired";

  // Active workspace details (prefer activeProject, fall back to profile settings)
  const activeSiteUrl = activeProject?.wp_base_url || settings?.wp_base_url || "";
  const activeSiteDomain = getCleanDomain(activeSiteUrl);
  const activeApiUser = activeProject?.wp_api_user || settings?.wp_api_user || "";
  const activeAiProvider = activeProject?.ai_provider || settings?.ai_provider || "gemini";
  const activePosture = activeProject?.publish_posture || settings?.publish_posture || "always_draft";
  const activeCronEnabled = activeProject ? activeProject.is_automation_enabled : Boolean(settings?.is_automation_enabled);
  const activeDailyQuota = activeProject?.daily_quota ?? settings?.daily_quota ?? 1;
  const activeLastRun = activeProject?.last_run_at ?? settings?.last_run_at ?? null;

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
      {/* ── TOP PROFILE HERO BANNER (WPAutoPoster Editorial Navy) ────────── */}
      <div className="wp-dash-hero p-6 sm:p-8 text-white">
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left Avatar & Identity */}
          <div className="flex items-center space-x-4 sm:space-x-5">
            <div
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl text-white font-extrabold text-2xl sm:text-3xl flex items-center justify-center shadow-lg ring-4 ring-[#f27a2e]/25 shrink-0"
              style={{ background: "linear-gradient(135deg, #fb923c, #e14d2a)" }}
            >
              {initial}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight truncate">
                  {currentUser?.full_name || "Account Profile"}
                </h1>
                {currentUser?.role === "admin" && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/15 text-amber-300 border border-amber-400/30">
                    <Shield className="w-3 h-3 mr-1 fill-amber-300" />
                    Platform Admin
                  </span>
                )}
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-400/15 text-emerald-300 border border-emerald-400/30">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Verified
                </span>
              </div>

              <div className="flex items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-300 mt-1.5 flex-wrap">
                <span className="flex items-center space-x-1.5">
                  <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{currentUser?.email}</span>
                </span>
                {currentUser?.whatsapp_number && (
                  <>
                    <span className="text-slate-600">•</span>
                    <span className="flex items-center space-x-1.5 text-emerald-300 font-medium">
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>{currentUser.whatsapp_number}</span>
                    </span>
                  </>
                )}
                <span className="text-slate-600">•</span>
                <span className="flex items-center space-x-1.5 text-slate-400">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>Member since {formatFullDate(currentUser?.created_at).split(",")[0]}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Plan Badge & Quick Links */}
          <div className="w-full md:w-auto flex flex-col items-stretch md:items-end gap-2.5 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-white/10">
            <div className="inline-flex items-center self-start md:self-end space-x-2 px-3.5 py-1.5 rounded-xl bg-[#f27a2e]/15 backdrop-blur-md border border-[#f27a2e]/35">
              <Zap className="w-4 h-4 text-[#ffba8c] fill-[#ffba8c]" />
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

            <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full md:w-auto">
              <Link
                href="/billing"
                className="text-xs font-semibold text-[#ffba8c] hover:text-white px-3.5 py-2 sm:py-1.5 rounded-full bg-[#f27a2e]/15 hover:bg-[#f27a2e]/25 border border-[#f27a2e]/35 transition flex items-center justify-center space-x-1.5"
              >
                <CreditCard className="w-3.5 h-3.5 shrink-0" />
                <span>Billing &amp; Plans</span>
              </Link>
              <Link
                href="/settings"
                className="text-xs font-semibold text-slate-200 hover:text-white px-3.5 py-2 sm:py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-center justify-center space-x-1.5"
              >
                <Settings className="w-3.5 h-3.5 shrink-0" />
                <span>Site Settings</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── ACCOUNT SNAPSHOT KPI STRIP ───────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* KPI 1: Projects Created */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 shadow-sm hover:border-emerald-200 transition">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 truncate">
              Projects
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <FolderKanban className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="mt-2 sm:mt-2.5 flex items-baseline gap-1 sm:gap-1.5">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{projectSummary.totalProjects}</span>
            <span className="text-xs sm:text-sm font-semibold text-slate-400">/ {maxProjects}</span>
          </div>
          <div className="mt-2 sm:mt-2.5 space-y-1">
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  projectSlotPercent >= 100 ? "bg-amber-500" : "bg-emerald-500"
                }`}
                style={{ width: `${projectSlotPercent}%` }}
              />
            </div>
            <p className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium truncate">
              {remainingProjectSlots > 0
                ? `${remainingProjectSlots} ${remainingProjectSlots === 1 ? "slot" : "slots"} left`
                : "Limit reached"}
            </p>
          </div>
        </div>

        {/* KPI 2: Connected WordPress Sites */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 shadow-sm hover:border-emerald-200 transition">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 truncate">
              Connected Sites
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl bg-teal-50 text-teal-600 shrink-0">
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="mt-2 sm:mt-2.5 flex flex-wrap items-baseline gap-1 sm:gap-1.5">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{projectSummary.connectedSitesCount}</span>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-400">
              of {projectSummary.totalProjects} {projectSummary.totalProjects === 1 ? "site" : "sites"}
            </span>
          </div>
          <div className="mt-2.5 sm:mt-3 flex items-center gap-1.5 text-[10.5px] sm:text-[11px] font-medium">
            {projectSummary.activeCronCount > 0 ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="truncate">{projectSummary.activeCronCount} active cron</span>
              </span>
            ) : (
              <span className="text-slate-500 truncate">No active schedules</span>
            )}
          </div>
        </div>

        {/* KPI 3: Monthly Article Quota */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 shadow-sm hover:border-emerald-200 transition">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 truncate">
              Monthly Quota
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="mt-2 sm:mt-2.5 flex items-baseline gap-1 sm:gap-1.5">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{used}</span>
            <span className="text-xs sm:text-sm font-semibold text-slate-400">/ {quota}</span>
          </div>
          <div className="mt-2 sm:mt-2.5 space-y-1">
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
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
            <p className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium truncate">
              <strong className="text-slate-700">{quotaRemaining}</strong> articles left
            </p>
          </div>
        </div>

        {/* KPI 4: Published Output */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 shadow-sm hover:border-emerald-200 transition">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 truncate">
              Published
            </span>
            <div className="p-1.5 sm:p-2 rounded-xl bg-slate-100 text-slate-700 shrink-0">
              <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="mt-2 sm:mt-2.5 flex flex-wrap items-baseline gap-1 sm:gap-1.5">
            <span className="text-xl sm:text-2xl font-black text-emerald-700">{projectSummary.totalPublished}</span>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-400">posts live</span>
          </div>
          <p className="mt-2.5 sm:mt-3 text-[10.5px] sm:text-[11px] text-slate-500 font-medium truncate">
            <strong className="text-slate-700">{projectSummary.totalKeywords}</strong> total keywords
          </p>
        </div>
      </div>

      {/* ── MY PROJECTS & CONNECTED WORDPRESS SITES SECTION ──────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-emerald-50/50 via-white to-teal-50/40">
          <div className="flex items-start sm:items-center space-x-3">
            <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-sm shadow-emerald-600/20 shrink-0">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  My Projects &amp; Connected Sites
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {projectSummary.totalProjects} / {maxProjects} Projects
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                  {projectSummary.connectedSitesCount} Connected
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                All workspaces under your account, their connected WordPress domains, automation cadence, and publishing progress.
              </p>
            </div>
          </div>

          <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refreshProjects()}
              disabled={projectsLoading}
              className="w-full sm:w-auto justify-center border-slate-200 text-slate-600 hover:text-emerald-700 hover:border-emerald-300 h-9 text-xs font-semibold"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${projectsLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>

            {canCreateMore ? (
              <Link
                href="/settings"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/20 transition h-9 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>Add / Connect Site</span>
              </Link>
            ) : (
              <Link
                href="/billing"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-emerald-700 shadow-sm transition h-9 whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Upgrade Slots</span>
              </Link>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {projectsLoading && projects.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-44 rounded-xl border border-slate-200 bg-slate-50/70 animate-pulse p-5"
                />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3 border border-emerald-100">
                <Globe className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">No projects created yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Connect your first WordPress site to start publishing SEO-optimized articles on autopilot. Your current{" "}
                <span className="capitalize font-semibold text-slate-700">{currentUser?.subscription_tier || "free"}</span>{" "}
                plan supports up to <strong className="text-slate-800">{maxProjects}</strong>{" "}
                {maxProjects === 1 ? "project" : "projects"}.
              </p>
              <Link
                href="/settings"
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Connect Your First WordPress Site</span>
              </Link>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 ${
                projects.length > 1 ? "md:grid-cols-2" : ""
              } gap-4`}
            >
              {projects.map((proj) => {
                const domain = getCleanDomain(proj.wp_base_url);
                const isConnected = Boolean(domain);
                const isActive = activeProject?.id === proj.id;
                const totalKw = proj.keywords_count ?? 0;
                const pubKw = proj.published_count ?? 0;

                return (
                  <div
                    key={proj.id}
                    className={`group rounded-2xl border p-4 sm:p-5 transition-all flex flex-col justify-between gap-4 ${
                      isActive
                        ? "border-emerald-300 bg-gradient-to-br from-emerald-50/50 via-white to-white shadow-sm ring-1 ring-emerald-500/15"
                        : "border-slate-200/90 bg-white hover:border-emerald-300/80 hover:shadow-sm"
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Card Header: Name + Status Badges */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start space-x-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                              isConnected
                                ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                                : "bg-amber-50 text-amber-600 border-amber-200"
                            }`}
                          >
                            <Globe className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h3 className="text-sm font-extrabold text-slate-900 truncate">
                                {proj.name}
                              </h3>
                              {isActive && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                                  Active
                                </span>
                              )}
                              {proj.is_default && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                                  Default
                                </span>
                              )}
                            </div>

                            {isConnected ? (
                              <a
                                href={getClickableUrl(proj.wp_base_url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline truncate max-w-full"
                              >
                                <span className="truncate">{domain}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            ) : (
                              <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                                <AlertTriangle className="w-3 h-3 shrink-0" />
                                <span>WordPress URL not configured yet</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 border ${
                            isConnected
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isConnected
                                ? proj.is_automation_enabled
                                  ? "bg-emerald-500 animate-pulse"
                                  : "bg-emerald-500"
                                : "bg-amber-500"
                            }`}
                          />
                          {isConnected ? "Connected" : "Pending Setup"}
                        </span>
                      </div>

                      {/* Metadata Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                            <Radio className="w-3 h-3 text-emerald-600" />
                            <span>Automation</span>
                          </div>
                          <div className="mt-1 font-bold text-slate-800 truncate">
                            {proj.is_automation_enabled ? (
                              <span className="text-emerald-700">Auto • {proj.daily_quota || 1}/day</span>
                            ) : (
                              <span className="text-slate-500">Paused</span>
                            )}
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                            <Cpu className="w-3 h-3 text-teal-600" />
                            <span>AI &amp; Mode</span>
                          </div>
                          <div className="mt-1 font-bold text-slate-800 capitalize truncate">
                            {proj.ai_provider || "gemini"} •{" "}
                            {proj.publish_posture === "auto_publish" ? "Live" : "Draft"}
                          </div>
                        </div>

                        <div className="col-span-2 sm:col-span-1 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                            <ListTodo className="w-3 h-3 text-slate-500" />
                            <span>Keywords</span>
                          </div>
                          <div className="mt-1 font-bold text-slate-800 truncate">
                            <span className="text-emerald-700">{pubKw}</span> / {totalKw} live
                          </div>
                        </div>
                      </div>

                      {/* Secondary line: WP API User + Last Run */}
                      <div className="flex items-center justify-between text-[11px] text-slate-500 px-0.5 flex-wrap gap-2">
                        <span>
                          WP User:{" "}
                          <strong className="font-mono text-slate-700">
                            {proj.wp_api_user || "—"}
                          </strong>
                        </span>
                        <span>
                          Last run:{" "}
                          <strong className="text-slate-700">
                            {proj.last_run_at ? formatRelativeTime(proj.last_run_at) : "Never"}
                          </strong>
                        </span>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="grid grid-cols-2 sm:flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSwitchProject(proj, "/settings")}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 transition"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          <span>Site Settings</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSwitchProject(proj, "/keywords")}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 transition"
                        >
                          <ListTodo className="w-3.5 h-3.5" />
                          <span>Keywords</span>
                        </button>
                      </div>

                      {!isActive ? (
                        <button
                          type="button"
                          onClick={() => handleSwitchProject(proj)}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 px-2.5 py-2 sm:py-1.5 rounded-lg bg-emerald-50/70 sm:bg-transparent hover:bg-emerald-50 transition"
                        >
                          <span>Switch Workspace</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="inline-flex items-center justify-center sm:justify-start gap-1 text-[11px] font-bold text-emerald-700 px-2 py-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Current Workspace</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── MAIN 2-COLUMN GRID: PROFILE & SECURITY | SUBSCRIPTION & ACTIVE SITE ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Personal Info & Password Settings */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Personal Details */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-100">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Personal Information</h2>
                <p className="text-xs text-slate-500">
                  Update your display name, WhatsApp contact, and review account identification.
                </p>
              </div>
            </div>

            <form onSubmit={handleUpdateName} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                <Input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="text-sm font-medium focus-visible:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>WhatsApp Number</span>
                  <span className="text-[11px] font-normal text-slate-400">Include country code (e.g. +91)</span>
                </label>
                <div className="relative">
                  <Input
                    type="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="text-sm font-medium pl-9 focus-visible:ring-emerald-500"
                  />
                  <Phone className="w-4 h-4 text-emerald-600 absolute left-3 top-3 pointer-events-none" />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Add your WhatsApp number for priority live support and publishing assistance.
                </span>
              </div>

              <div className="flex items-center justify-end">
                <Button
                  type="submit"
                  disabled={
                    isUpdatingName ||
                    (fullName.trim() === (currentUser?.full_name || "") &&
                      whatsappNumber.trim() === (currentUser?.whatsapp_number || ""))
                  }
                  className="w-full sm:w-auto justify-center bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 font-bold shadow-sm shadow-emerald-600/20"
                >
                  {isUpdatingName ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Profile Changes</span>
                  )}
                </Button>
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
                    <span className="capitalize">
                      {currentUser?.role === "admin" ? "Platform Administrator" : "Standard Tenant"}
                    </span>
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
                      className="text-slate-400 hover:text-emerald-600 p-0.5 rounded transition"
                      title="Copy User ID"
                    >
                      {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-2 text-[11px] text-slate-400 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
                <span>
                  Account created: <strong className="text-slate-600">{formatFullDate(currentUser?.created_at)}</strong>
                </span>
                <span>({formatRelativeTime(currentUser?.created_at)})</span>
              </div>
            </form>
          </div>

          {/* Card 2: Security & Password Management */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-100">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Security &amp; Password</h2>
                <p className="text-xs text-slate-500">Change your password to keep your WPAutoPoster account secure.</p>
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
                    className="pr-10 text-sm focus-visible:ring-emerald-500"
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
                      className="pr-10 text-sm focus-visible:ring-emerald-500"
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
                    className="text-sm focus-visible:ring-emerald-500"
                    required
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 space-y-1">
                <span className="font-semibold text-slate-700">Security Guideline:</span>
                <p>
                  Use a strong passphrase containing uppercase, lowercase, numbers, and symbols. Changing your password
                  updates your credentials across all active devices.
                </p>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={isUpdatingPass || !currentPassword || !newPassword}
                  className="w-full sm:w-auto justify-center bg-slate-900 hover:bg-slate-800 text-white font-bold"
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

        {/* Right Column (5 cols): Subscription & Active Workspace Telemetry */}
        <div className="lg:col-span-5 space-y-6">
          {/* Card 3: Subscription & Quota Usage */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
                  <Zap className="w-5 h-5 fill-emerald-600" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Subscription &amp; Quota</h2>
                  <p className="text-xs text-slate-500">Current billing cycle &amp; publishing limits.</p>
                </div>
              </div>
              <Link
                href="/billing"
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1"
              >
                <span>Plans</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="mt-5 space-y-4">
              <div className="p-4 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 rounded-xl border border-emerald-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                    Active Plan
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize bg-emerald-600 text-white shadow-sm">
                    {currentUser?.subscription_tier || "free"} Plan
                  </span>
                </div>

                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-black text-slate-900">{quota}</span>
                  <span className="text-xs text-slate-500 font-medium">articles / 1-month cycle</span>
                </div>

                {/* Article Quota Progress Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between text-xs font-mono font-medium text-slate-600">
                    <span>
                      {used} used ({quotaPercent}%)
                    </span>
                    <span className="text-slate-900 font-bold">{quotaRemaining} remaining</span>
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

              {/* Plan Limits & Expiry Details */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs space-y-2.5">
                <div className="flex items-center justify-between text-slate-700">
                  <span className="flex items-center space-x-1.5 font-medium">
                    <FolderKanban className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Project Allowance:</span>
                  </span>
                  <strong className="text-slate-900">
                    {projectSummary.totalProjects} / {maxProjects} {maxProjects === 1 ? "site" : "sites"}
                  </strong>
                </div>

                <div className="flex items-center justify-between text-slate-700">
                  <span className="flex items-center space-x-1.5 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Cycle Expiry / Renewal:</span>
                  </span>
                  <strong className="text-slate-900">{formattedReset || "Monthly Rolling"}</strong>
                </div>

                <div className="flex items-center justify-between text-slate-700">
                  <span className="flex items-center space-x-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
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
                className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition"
              >
                <Zap className="w-3.5 h-3.5 fill-white" />
                <span>{isExpired ? "Renew Subscription" : "Upgrade Plan & Add Credits"}</span>
              </Link>
            </div>
          </div>

          {/* Card 4: Active Workspace Snapshot */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-teal-50 text-teal-600 rounded-xl border border-teal-100">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Active Workspace</h2>
                  <p className="text-xs text-slate-500">
                    {activeProject?.name || "Currently selected WordPress integration"}
                  </p>
                </div>
              </div>
              <Link
                href="/settings"
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1"
              >
                <span>Edit</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="mt-5 space-y-3 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 font-medium">Connected Site:</span>
                  {activeSiteDomain ? (
                    <a
                      href={getClickableUrl(activeSiteUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1 truncate"
                    >
                      <span className="truncate">{activeSiteDomain}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ) : (
                    <span className="text-slate-400 italic">Not connected</span>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">API Username:</span>
                  <span className="font-mono text-slate-800 font-semibold">{activeApiUser || "—"}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">AI Engine:</span>
                  <Badge variant="outline" className="text-[10px] capitalize font-semibold border-emerald-200 text-emerald-800 bg-emerald-50/60">
                    {activeAiProvider}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Publish Posture:</span>
                  <span className="font-semibold text-slate-700">
                    {activePosture === "auto_publish" ? "Auto Publish Live" : "Draft in WP"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Last Auto Run:</span>
                  <span className="font-semibold text-slate-700">
                    {activeLastRun ? formatRelativeTime(activeLastRun) : "No runs yet"}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                  <span className="text-slate-500 font-medium">Auto-Posting Cron:</span>
                  {activeCronEnabled ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      Active • {activeDailyQuota}/day
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                      Paused / Off
                    </span>
                  )}
                </div>
              </div>

              {/* Keyword Stats summary */}
              {!loading && stats && (
                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="text-lg font-black text-slate-900">{stats.total_keywords}</div>
                    <div className="text-[10px] text-slate-500 font-medium">Total Queue</div>
                  </div>
                  <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="text-lg font-black text-emerald-700">{stats.published_keywords}</div>
                    <div className="text-[10px] text-emerald-700 font-medium">Published</div>
                  </div>
                  <div className="p-2.5 bg-teal-50 rounded-xl border border-teal-200">
                    <div className="text-lg font-black text-teal-700">{stats.planned_keywords}</div>
                    <div className="text-[10px] text-teal-700 font-medium">Planned</div>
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
