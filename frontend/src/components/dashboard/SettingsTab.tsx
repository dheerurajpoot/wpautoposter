"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useProject } from "@/context/project-context";
import { apiFetch, UserSettings } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Globe,
  Activity,
  Cpu,
  Clock,
  Check,
  AlertCircle,
  CheckCircle2,
  Play,
  Zap,
  Calendar,
  Sparkles,
  Layers,
  HelpCircle,
  Eye,
  EyeOff,
  KeyRound,
  ExternalLink,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Sliders,
  Settings2,
  Trash2,
  ArrowRight,
  Laptop,
  RefreshCw,
  FileText,
  Send,
} from "lucide-react";

const POPULAR_TIMEZONES = [
  { label: "India Standard Time (IST - UTC+5:30)", value: "Asia/Kolkata" },
  { label: "US Eastern Time (New York / EDT - UTC-4)", value: "America/New_York" },
  { label: "US Central Time (Chicago / CDT - UTC-5)", value: "America/Chicago" },
  { label: "US Mountain Time (Denver / MDT - UTC-6)", value: "America/Denver" },
  { label: "US Pacific Time (Los Angeles / PDT - UTC-7)", value: "America/Los_Angeles" },
  { label: "United Kingdom (London / GMT/BST)", value: "Europe/London" },
  { label: "Central Europe (Berlin, Paris / CET - UTC+1)", value: "Europe/Berlin" },
  { label: "United Arab Emirates (Dubai / GST - UTC+4)", value: "Asia/Dubai" },
  { label: "Singapore & Malaysia (SGT - UTC+8)", value: "Asia/Singapore" },
  { label: "Japan Standard Time (Tokyo / JST - UTC+9)", value: "Asia/Tokyo" },
  { label: "Australia Eastern (Sydney / AEST - UTC+10)", value: "Australia/Sydney" },
  { label: "Coordinated Universal Time (UTC)", value: "UTC" },
];

/**
 * Builds an evenly distributed 24-hour schedule based on daily post quota and preferred start time.
 */
function buildDistributedSchedule(dailyQuota: number, startHour = 9, startMinute = 0) {
  const quota = Math.max(1, Math.min(24, Math.floor(dailyQuota || 1)));
  const cleanMinute = Math.max(0, Math.min(59, Math.floor(startMinute || 0)));
  const cleanStartHour = Math.max(0, Math.min(23, Math.floor(startHour || 9)));

  if (quota === 1) {
    const timeFormatted = `${String(cleanStartHour).padStart(2, "0")}:${String(cleanMinute).padStart(2, "0")}`;
    return {
      cron: `${cleanMinute} ${cleanStartHour} * * *`,
      hours: [cleanStartHour],
      intervalHours: 24,
      description: `1 post per day at ${formatHour12(timeFormatted)}`,
      slotsFormatted: [timeFormatted],
    };
  }

  const stepHours = 24 / quota;
  const hoursSet = new Set<number>();
  for (let i = 0; i < quota; i++) {
    const h = Math.round((cleanStartHour + i * stepHours) % 24);
    hoursSet.add(h);
  }
  const sortedHours = Array.from(hoursSet).sort((a, b) => a - b);
  const cron = `${cleanMinute} ${sortedHours.join(",")} * * *`;
  const intervalRounded = Math.round(stepHours * 10) / 10;
  const slotsFormatted = sortedHours.map(
    (h) => `${String(h).padStart(2, "0")}:${String(cleanMinute).padStart(2, "0")}`
  );

  return {
    cron,
    hours: sortedHours,
    intervalHours: intervalRounded,
    description: `${quota} posts per day (spaced every ~${intervalRounded} hours)`,
    slotsFormatted,
  };
}

function formatHour12(hhmm: string): string {
  try {
    const [hStr, mStr] = hhmm.split(":");
    let h = parseInt(hStr, 10);
    const m = mStr || "00";
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12;
    if (h === 0) h = 12;
    return `${String(h).padStart(2, "0")}:${m} ${ampm}`;
  } catch {
    return hhmm;
  }
}

function cleanSiteUrl(url: string): string {
  if (!url || !url.trim()) return "";
  let clean = url.trim();
  clean = clean.replace(/^(https?):\/+/i, "$1://");
  if (!/^https?:\/\//i.test(clean)) {
    clean = "https://" + clean.replace(/^\/+/, "");
  }
  return clean.replace(/\/+$/, "");
}

function cronToTimeString(cron: string): string {
  try {
    const parts = (cron || "0 9 * * *").trim().split(/\s+/);
    if (parts.length >= 2) {
      const min = parseInt(parts[0], 10) || 0;
      let hr = 9;
      if (parts[1].includes(",")) {
        const hrs = parts[1].split(",").map((h) => parseInt(h, 10));
        hr = hrs.find((h) => h >= 8 && h <= 11) ?? hrs[0] ?? 9;
      } else {
        hr = parseInt(parts[1], 10) || 9;
      }
      return `${String(hr).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
    }
  } catch {
    // fallback
  }
  return "09:00";
}

function formatDisplayDate(dateStr: string | null | undefined, tz: string): string {
  if (!dateStr) return "Never";
  try {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat("en-US", {
      timeZone: tz || "Asia/Kolkata",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  } catch {
    return dateStr;
  }
}

export function SettingsTab() {
  const { showToast } = useToast();
  const { activeProject, projects, refreshProjects, setDefaultProject, deleteProject } = useProject();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  // Manual scheduled test state
  const [runningBatch, setRunningBatch] = useState(false);
  const [batchResult, setBatchResult] = useState<{ ok: boolean; message: string } | null>(null);

  // Collapsible section states
  const [showWpGuide, setShowWpGuide] = useState(false);
  const [showAdvancedAi, setShowAdvancedAi] = useState(false);

  // Settings form states
  const [projectName, setProjectName] = useState("");
  const [wpBaseUrl, setWpBaseUrl] = useState("");
  const [wpApiUser, setWpApiUser] = useState("");
  const [wpAppPassword, setWpAppPassword] = useState("");
  const [showWpPassword, setShowWpPassword] = useState(false);
  const [hasWpPassword, setHasWpPassword] = useState(false);
  const [aiProvider, setAiProvider] = useState<"gemini" | "openai">("gemini");
  const [aiApiKey, setAiApiKey] = useState("");
  const [showAiApiKey, setShowAiApiKey] = useState(false);
  const [publishPosture, setPublishPosture] = useState<"always_draft" | "auto_publish">("auto_publish");
  const [dailyQuota, setDailyQuota] = useState(1);
  const [scheduledTime, setScheduledTime] = useState("09:00");
  const [cronTz, setCronTz] = useState("Asia/Kolkata");
  const [isAutomationEnabled, setIsAutomationEnabled] = useState(false);
  const [lastRunAt, setLastRunAt] = useState<string | null>(null);
  const [nextRunAt, setNextRunAt] = useState<string | null>(null);

  // Computed distributed schedule preview
  const distributedSchedule = useMemo(() => {
    const [hStr, mStr] = scheduledTime.split(":");
    const h = parseInt(hStr, 10) || 9;
    const m = parseInt(mStr, 10) || 0;
    return buildDistributedSchedule(dailyQuota, h, m);
  }, [dailyQuota, scheduledTime]);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{ settings: UserSettings & { has_wp_password?: boolean; project_name?: string } }>("/api/dashboard/settings");
      if (data.settings) {
        setProjectName(data.settings.project_name || activeProject?.name || "");
        setWpBaseUrl(data.settings.wp_base_url || "");
        setWpApiUser(data.settings.wp_api_user || "");
        setWpAppPassword((data.settings as any).wp_app_password || data.settings.wp_app_password_encrypted || "");
        setHasWpPassword(Boolean(data.settings.has_wp_password));
        setAiProvider(data.settings.ai_provider || "gemini");
        setPublishPosture(data.settings.publish_posture || "auto_publish");
        setDailyQuota(data.settings.daily_quota || 1);
        setScheduledTime(cronToTimeString(data.settings.cron_schedule));
        setCronTz(data.settings.cron_timezone || "Asia/Kolkata");
        setIsAutomationEnabled(Boolean(data.settings.is_automation_enabled));
        setLastRunAt(data.settings.last_run_at || null);
        setNextRunAt(data.settings.next_run_at || null);
      }
    } catch (err: any) {
      showToast(err.message || "Failed to load settings", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, [activeProject?.id]);

  const isWpConfigured = Boolean(wpBaseUrl && wpApiUser && (hasWpPassword || wpAppPassword));

  const handleTestWordPress = async () => {
    setTesting(true);
    setTestResult(null);
    const cleanedUrl = cleanSiteUrl(wpBaseUrl);
    if (cleanedUrl && cleanedUrl !== wpBaseUrl) {
      setWpBaseUrl(cleanedUrl);
    }
    try {
      const res = await apiFetch<{ ok: boolean; message?: string; error?: string }>("/api/dashboard/settings/test-wp", {
        method: "POST",
        body: {
          wp_base_url: cleanedUrl || wpBaseUrl,
          wp_api_user: wpApiUser,
          wp_app_password: wpAppPassword,
        } as any,
      });

      if (res.ok) {
        setTestResult({ ok: true, message: res.message || "WordPress REST API connected and authorized successfully!" });
        showToast("WordPress connected successfully!", "success");
      } else {
        setTestResult({ ok: false, message: res.error || "Connection refused" });
        showToast(res.error || "Connection failed", "error");
      }
    } catch (err: any) {
      setTestResult({ ok: false, message: err.message || "Connection failed" });
      showToast(err.message || "WordPress test failed", "error");
    } finally {
      setTesting(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const cleanedUrl = cleanSiteUrl(wpBaseUrl);
    if (cleanedUrl && cleanedUrl !== wpBaseUrl) {
      setWpBaseUrl(cleanedUrl);
    }
    try {
      await apiFetch("/api/dashboard/settings", {
        method: "POST",
        body: {
          name: projectName.trim() || undefined,
          wp_base_url: cleanedUrl || wpBaseUrl.trim(),
          wp_api_user: wpApiUser.trim(),
          wp_app_password: wpAppPassword || undefined,
          ai_provider: aiProvider,
          ai_api_key: aiApiKey || undefined,
          publish_posture: publishPosture,
          daily_quota: Number(dailyQuota),
          cron_schedule: distributedSchedule.cron,
          cron_timezone: cronTz.trim(),
          is_automation_enabled: isAutomationEnabled,
        } as any,
      });

      showToast("WordPress & schedule settings saved successfully!", "success");
      await refreshProjects();
      await loadSettings();
    } catch (err: any) {
      showToast(err.message || "Failed to save settings", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleRunScheduledBatchNow = async () => {
    setRunningBatch(true);
    setBatchResult(null);
    try {
      showToast("Publishing next article from queue... Please wait.", "info");
      const res = await apiFetch<{
        ok: boolean;
        successCount: number;
        failedCount: number;
        messages: string[];
        keywordsProcessed: string[];
      }>("/api/dashboard/settings/run-scheduled-now", {
        method: "POST",
      });

      if (res.ok && res.successCount > 0) {
        setBatchResult({
          ok: true,
          message: `Successfully generated and published ${res.successCount} article to WordPress!`,
        });
        showToast(`Article published successfully!`, "success");
      } else if (res.ok && res.keywordsProcessed.length === 0) {
        setBatchResult({
          ok: false,
          message: res.messages[0] || "No planned keywords found in your queue to publish. Add keywords in the Keywords tab first.",
        });
        showToast("No planned keywords in queue", "error");
      } else {
        const errorDetail = res.messages.join("; ") || "Scheduled run encountered errors.";
        setBatchResult({
          ok: false,
          message: errorDetail,
        });
        showToast(`Run completed with warnings: ${errorDetail}`, "error");
      }
      await loadSettings();
    } catch (err: any) {
      setBatchResult({ ok: false, message: err.message || "Execution failed" });
      showToast(err.message || "Execution failed", "error");
    } finally {
      setRunningBatch(false);
    }
  };

  const handleDetectDeviceTimezone = () => {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) {
        setCronTz(detected);
        showToast(`Timezone set to ${detected}`, "success");
      }
    } catch {
      showToast("Could not detect device timezone", "error");
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* ── Top Header & Live Status ─────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              WordPress &amp; Automation
            </h2>
            {activeProject?.name && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80">
                {activeProject.name}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            Connect your WordPress website and automate your hands-free daily publishing schedule.
          </p>
        </div>

        {/* Live Status Indicators */}
        <div className="flex flex-wrap items-center gap-2">
          {/* WP Status */}
          {isWpConfigured ? (
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>WordPress Ready</span>
            </div>
          ) : (
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>WP Setup Needed</span>
            </div>
          )}

          {/* Autopilot Status */}
          {isAutomationEnabled ? (
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold shadow-xs">
              <Zap className="w-3.5 h-3.5 text-blue-600 animate-bounce" />
              <span>Autopilot Active ({dailyQuota}/day)</span>
            </div>
          ) : (
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-xs font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Autopilot Paused</span>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6" autoComplete="off">
        {/* Hidden inputs to avoid browser password managers filling personal passwords */}
        <input type="text" name="prevent_autofill_username" className="hidden" tabIndex={-1} autoComplete="off" />
        <input type="password" name="prevent_autofill_password" className="hidden" tabIndex={-1} autoComplete="new-password" />

        {/* ── CARD 1: WordPress Connection & Project Info ──────────── */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          {/* Card Header */}
          <div className="p-5 sm:p-6 bg-gradient-to-r from-slate-50 via-white to-blue-50/20 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20 shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                  <span>WordPress Site Connection</span>
                  {hasWpPassword && (
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-600" />
                      Connected
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-500">
                  Connect via WordPress REST API using a secure Application Password.
                </p>
              </div>
            </div>

            {/* Test Connection Button */}
            <div className="w-full sm:w-auto flex items-center shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={testing || !wpBaseUrl || !wpApiUser}
                onClick={handleTestWordPress}
                className="w-full sm:w-auto justify-center bg-white hover:bg-emerald-50 text-emerald-700 border-emerald-200 hover:border-emerald-300 text-xs font-semibold shadow-xs flex items-center space-x-1.5 transition"
              >
                <Activity className={`w-3.5 h-3.5 ${testing ? "animate-spin text-emerald-600" : "text-emerald-500"}`} />
                <span>{testing ? "Testing Connection..." : "Test WordPress Connection"}</span>
              </Button>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Live Test Result Banner */}
            {testResult && (
              <div
                className={`p-3.5 rounded-xl text-xs font-medium flex items-start space-x-2.5 transition animate-in fade-in duration-200 ${
                  testResult.ok
                    ? "bg-emerald-50/90 text-emerald-900 border border-emerald-200"
                    : "bg-rose-50/90 text-rose-900 border border-rose-200"
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <span className="font-semibold block">{testResult.ok ? "Success!" : "Connection Failed"}</span>
                  <span className="text-slate-600 leading-relaxed">{testResult.message}</span>
                </div>
              </div>
            )}

            {/* Credentials Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Project / Site Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Website / Project Name
                </label>
                <Input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Tech Radar Blog"
                  className="text-xs h-9"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Identifies this project in switcher
                </span>
              </div>

              {/* WordPress Site URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  WordPress URL
                </label>
                <Input
                  type="url"
                  name="wp_remote_site_base_url"
                  value={wpBaseUrl}
                  onChange={(e) => setWpBaseUrl(e.target.value)}
                  onBlur={() => {
                    if (wpBaseUrl.trim()) {
                      setWpBaseUrl(cleanSiteUrl(wpBaseUrl));
                    }
                  }}
                  placeholder="https://yourblog.com"
                  required
                  autoComplete="off"
                  className="text-xs h-9"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Root URL of your WordPress installation
                </span>
              </div>

              {/* WP Admin/Author Username */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  WordPress Username
                </label>
                <Input
                  type="text"
                  name="wp_remote_site_username_field"
                  value={wpApiUser}
                  onChange={(e) => setWpApiUser(e.target.value)}
                  placeholder="admin"
                  required
                  autoComplete="off"
                  data-lpignore="true"
                  data-1p-ignore="true"
                  className="text-xs h-9"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Author or Admin account on WordPress
                </span>
              </div>

              {/* WordPress Application Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">Application Password</label>
                  {hasWpPassword && (
                    <span className="text-[10px] text-emerald-600 font-semibold inline-flex items-center gap-0.5">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      Saved
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Input
                    type={showWpPassword ? "text" : "password"}
                    name="wp_remote_site_app_password_field"
                    value={wpAppPassword}
                    onChange={(e) => setWpAppPassword(e.target.value)}
                    placeholder={hasWpPassword ? "•••••••••••••••• (Leave blank to keep)" : "xxxx xxxx xxxx xxxx"}
                    className="pr-9 text-xs font-mono h-9"
                    autoComplete="new-password"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    data-form-type="other"
                  />
                  <button
                    type="button"
                    onClick={() => setShowWpPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition p-1"
                    title={showWpPassword ? "Hide password" : "View password"}
                  >
                    {showWpPassword ? (
                      <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                    ) : (
                      <Eye className="w-3.5 h-3.5 text-slate-500" />
                    )}
                  </button>
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  From WP Admin → Users → Profile
                </span>
              </div>
            </div>

            {/* Collapsible Helper: How to generate Application Password */}
            <div className="border border-slate-200/70 rounded-xl overflow-hidden bg-slate-50/60">
              <button
                type="button"
                onClick={() => setShowWpGuide((prev) => !prev)}
                className="w-full px-4 py-2.5 flex items-center justify-between text-left text-xs font-semibold text-slate-700 hover:bg-slate-100/60 transition"
              >
                <div className="flex items-center space-x-2">
                  <KeyRound className="w-4 h-4 text-blue-600" />
                  <span>How to generate your WordPress Application Password in 30 seconds</span>
                </div>
                <div className="flex items-center space-x-1 text-slate-400">
                  <span className="text-[11px]">{showWpGuide ? "Hide instructions" : "Show instructions"}</span>
                  {showWpGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {showWpGuide && (
                <div className="px-4 pb-4 pt-1 text-xs text-slate-600 space-y-2.5 border-t border-slate-200/60 bg-white">
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-600 pt-1">
                    <li>
                      In your WordPress Admin, go to <span className="font-semibold text-slate-900">Users → Profile</span> (or Edit User).
                    </li>
                    <li>
                      Scroll down to the <span className="font-semibold text-slate-900">Application Passwords</span> section.
                    </li>
                    <li>
                      Enter <code className="bg-slate-100 px-1.5 py-0.5 rounded text-blue-700 font-mono text-[11px]">WPAutoPoster</code> as the application name and click <span className="font-semibold text-slate-900">Add New Application Password</span>.
                    </li>
                    <li>
                      Copy the generated 16-character code (e.g. <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-[11px]">abcd 1234 efgh 5678</code>) and paste it into the field above.
                    </li>
                  </ol>
                  <div className="p-2.5 bg-amber-50/80 border border-amber-200/70 rounded-lg text-[11px] text-amber-900 flex items-start gap-2">
                    <span className="text-amber-600 font-bold shrink-0">💡 Note:</span>
                    <span>
                      Application Passwords never expose your main WordPress account password. If you ever reset your WordPress account password or click &quot;Log out of all other sessions&quot;, WordPress will revoke application passwords, and you will just need to generate a fresh one.
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── CARD 2: Daily Autopilot & Publishing Schedule ────────── */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          {/* Card Header with Master Switch */}
          <div className="p-5 sm:p-6 bg-gradient-to-r from-slate-50 via-white to-blue-50/30 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                  <span>Automated Daily Publishing Schedule</span>
                  {isAutomationEnabled && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Active
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-500">
                  Publish articles automatically from your planned keyword queue throughout the day.
                </p>
              </div>
            </div>

            {/* Master Toggle Switch */}
            <div className="flex items-center space-x-3 self-start sm:self-auto bg-white sm:bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-xs font-semibold text-slate-700">
                {isAutomationEnabled ? "Daily Autopilot is ON" : "Daily Autopilot is OFF"}
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAutomationEnabled}
                  onChange={(e) => setIsAutomationEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-6">
            {/* Publishing Posture: 2 Clickable Cards */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Publishing Mode
              </label>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {/* Auto Publish */}
                <div
                  onClick={() => setPublishPosture("auto_publish")}
                  className={`p-3 sm:p-3.5 rounded-xl border-2 cursor-pointer transition flex flex-col sm:flex-row items-start gap-2.5 sm:space-x-3 sm:gap-0 ${
                    publishPosture === "auto_publish"
                      ? "border-emerald-500 bg-emerald-50/40 shadow-xs"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      publishPosture === "auto_publish"
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Send className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1 sm:space-x-2">
                      <span className="text-xs font-bold text-slate-900">Auto-Publish Live</span>
                      <span className="text-[9.5px] sm:text-[10px] font-semibold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                        Recommended
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Articles immediately go live on your WordPress blog on schedule.
                    </p>
                  </div>
                </div>

                {/* Drafts Only */}
                <div
                  onClick={() => setPublishPosture("always_draft")}
                  className={`p-3 sm:p-3.5 rounded-xl border-2 cursor-pointer transition flex flex-col sm:flex-row items-start gap-2.5 sm:space-x-3 sm:gap-0 ${
                    publishPosture === "always_draft"
                      ? "border-blue-500 bg-blue-50/40 shadow-xs"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      publishPosture === "always_draft"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-xs font-bold text-slate-900 block">Create Drafts Only</span>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Articles are saved as WordPress Drafts for manual review first.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Schedule Configuration Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* Daily Articles Count */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Daily Articles to Publish
                </label>
                <div className="flex items-center space-x-2">
                  <Input
                    type="number"
                    min={1}
                    max={12}
                    value={dailyQuota}
                    onChange={(e) => setDailyQuota(Math.max(1, Math.min(12, parseInt(e.target.value) || 1)))}
                    className="w-20 font-bold text-center h-9"
                  />
                  <div className="flex flex-wrap gap-1">
                    {[1, 2, 3, 5, 8].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setDailyQuota(q)}
                        className={`text-xs px-2 py-1 rounded-md border font-semibold transition ${
                          dailyQuota === q
                            ? "bg-blue-600 text-white border-blue-600 shadow-2xs"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Evenly distributed every 24h
                </span>
              </div>

              {/* Preferred Daily Start Time */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Starting Time (First Post)
                </label>
                <Input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="font-semibold text-xs h-9"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {["06:00", "09:00", "12:00", "18:00"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setScheduledTime(t)}
                      className={`text-[10px] px-1.5 py-0.5 rounded border transition ${
                        scheduledTime === t
                          ? "bg-blue-50 border-blue-400 text-blue-700 font-bold"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {formatHour12(t)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Timezone Selector */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">Timezone</label>
                  <button
                    type="button"
                    onClick={handleDetectDeviceTimezone}
                    className="text-[11px] text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-0.5"
                  >
                    <Laptop className="w-3 h-3" />
                    <span>Auto-detect</span>
                  </button>
                </div>
                <select
                  value={cronTz}
                  onChange={(e) => setCronTz(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring h-9"
                >
                  {POPULAR_TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                  {!POPULAR_TIMEZONES.some((tz) => tz.value === cronTz) && (
                    <option value={cronTz}>{cronTz} (Custom)</option>
                  )}
                </select>
                <span className="text-[11px] text-slate-400 mt-1 block truncate">
                  Current: {cronTz}
                </span>
              </div>
            </div>

            {/* Smart Distribution Visual Timeline */}
            <div className="bg-blue-50/50 border border-blue-100/90 rounded-xl p-4 text-xs space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-2 text-blue-950 font-bold text-xs">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span>
                    Publishing Schedule Overview ({dailyQuota} {dailyQuota === 1 ? "article" : "articles"} / day)
                  </span>
                </div>
                {dailyQuota > 1 && (
                  <span className="text-[11px] font-bold text-blue-700 bg-white px-2 py-0.5 rounded-full border border-blue-200/80 shadow-2xs">
                    Spaced every ~{distributedSchedule.intervalHours} hours
                  </span>
                )}
              </div>

              {/* Slots Badges */}
              <div className="flex flex-wrap gap-2 pt-1">
                {distributedSchedule.slotsFormatted.map((slot, idx) => (
                  <div
                    key={slot}
                    className="inline-flex items-center space-x-1.5 bg-white text-blue-950 border border-blue-200/90 px-2.5 py-1.5 rounded-lg text-xs font-semibold shadow-xs"
                  >
                    <Clock className="w-3.5 h-3.5 text-blue-500" />
                    <span>{formatHour12(slot)}</span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      (Post #{idx + 1})
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                {dailyQuota === 1
                  ? `An article will be generated and published every single day at ${formatHour12(scheduledTime)} ${cronTz}.`
                  : `Your ${dailyQuota} articles will automatically publish 1 by 1 across the day at these exact intervals in ${cronTz}.`}
              </p>
            </div>

            {/* Execution Status & Next Run Box */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs">
              <div>
                <span className="text-slate-400 block text-[11px] font-medium">Last Automated Execution</span>
                <span className="font-semibold text-slate-800 text-xs">
                  {formatDisplayDate(lastRunAt, cronTz)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px] font-medium">Next Scheduled Execution</span>
                <span className="font-semibold text-blue-700 text-xs flex items-center space-x-1.5">
                  {isAutomationEnabled ? (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping" />
                      <span>{formatDisplayDate(nextRunAt, cronTz)}</span>
                    </>
                  ) : (
                    <span className="text-slate-400 font-medium">Paused (Enable toggle above to start)</span>
                  )}
                </span>
              </div>
            </div>

            {/* Test Action: Run Next Scheduled Post Now */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-slate-800 block">
                  Verify &amp; Test Automation Now
                </span>
                <span className="text-[11px] text-slate-500">
                  Takes the next keyword from your queue and publishes it right away to confirm formatting and connection.
                </span>
              </div>

              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={runningBatch || !isWpConfigured}
                onClick={handleRunScheduledBatchNow}
                className="border-blue-200 text-blue-700 hover:bg-blue-50 font-semibold text-xs flex items-center space-x-1.5 shrink-0 self-start sm:self-auto"
              >
                <Play className={`w-3.5 h-3.5 ${runningBatch ? "animate-spin text-blue-600" : "text-blue-500"}`} />
                <span>{runningBatch ? "Publishing Now..." : "Publish 1 Article Now"}</span>
              </Button>
            </div>

            {batchResult && (
              <div
                className={`p-3.5 rounded-xl text-xs font-medium flex items-start space-x-2.5 transition animate-in fade-in duration-200 ${
                  batchResult.ok
                    ? "bg-emerald-50/90 text-emerald-900 border border-emerald-200"
                    : "bg-amber-50/90 text-amber-900 border border-amber-200"
                }`}
              >
                {batchResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <span className="font-semibold block">{batchResult.ok ? "Published Successfully!" : "Notice"}</span>
                  <span className="text-slate-600 leading-relaxed">{batchResult.message}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── CARD 3 (Collapsible & Low Priority): Custom AI API Key ─ */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShowAdvancedAi((prev) => !prev)}
            className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-slate-50/70 transition"
          >
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <Cpu className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-bold text-slate-800">
                    Advanced: Custom AI API Key &amp; Provider
                  </h4>
                  <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    Optional
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {showAdvancedAi
                    ? "Click to collapse"
                    : "Not needed for most users — Platform AI credits are included with your subscription."}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1 text-slate-400">
              <span className="text-xs hidden sm:inline">{showAdvancedAi ? "Hide" : "Expand"}</span>
              {showAdvancedAi ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          {showAdvancedAi && (
            <div className="p-5 sm:p-6 border-t border-slate-100 space-y-4 bg-slate-50/30">
              {/* Informational Callout */}
              <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-xl text-xs text-blue-950 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Built-in AI is already active!</strong> Your plan includes full access to our managed AI generation cluster. You only need to provide an API key here if you want to bypass platform limits using your own OpenAI or Google Gemini billing.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {/* AI Provider Radios */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    AI Engine
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label
                      className={`flex items-center space-x-2.5 p-3 rounded-xl border-2 cursor-pointer transition ${
                        aiProvider === "gemini"
                          ? "border-blue-600 bg-blue-50/30"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="ai-provider"
                        value="gemini"
                        checked={aiProvider === "gemini"}
                        onChange={() => setAiProvider("gemini")}
                        className="text-blue-600"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">Google Gemini</span>
                        <span className="text-[10px] text-slate-500">Fast &amp; SEO Grounded</span>
                      </div>
                    </label>

                    <label
                      className={`flex items-center space-x-2.5 p-3 rounded-xl border-2 cursor-pointer transition ${
                        aiProvider === "openai"
                          ? "border-blue-600 bg-blue-50/30"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="ai-provider"
                        value="openai"
                        checked={aiProvider === "openai"}
                        onChange={() => setAiProvider("openai")}
                        className="text-blue-600"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">OpenAI GPT-4o</span>
                        <span className="text-[10px] text-slate-500">Creative Output</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Custom API Key Input */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Custom API Key (Optional)
                  </label>
                  <div className="relative">
                    <Input
                      type={showAiApiKey ? "text" : "password"}
                      value={aiApiKey}
                      onChange={(e) => setAiApiKey(e.target.value)}
                      placeholder="Leave blank to use Platform AI credits"
                      className="pr-9 text-xs font-mono h-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAiApiKey((prev) => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                      title={showAiApiKey ? "Hide key" : "Show key"}
                    >
                      {showAiApiKey ? (
                        <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                      ) : (
                        <Eye className="w-3.5 h-3.5 text-slate-500" />
                      )}
                    </button>
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    {aiProvider === "gemini" ? "Google AI Studio API key" : "OpenAI Platform API key"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── CARD 4: Project Management / Danger Zone ─────────────── */}
        {projects.length > 1 && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-slate-800 block">Multi-Project Management</span>
              <span className="text-[11px] text-slate-500">
                You are currently configuring <span className="font-semibold text-slate-700">{activeProject?.name}</span>.
              </span>
            </div>

            <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center gap-2">
              {!activeProject?.is_default && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    if (activeProject) {
                      await setDefaultProject(activeProject.id);
                      showToast(`"${activeProject.name}" set as your default project`, "success");
                    }
                  }}
                  className="w-full sm:w-auto justify-center text-xs text-slate-700 border-slate-200 hover:bg-slate-50"
                >
                  Set as Default
                </Button>
              )}

              {activeProject && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    if (
                      confirm(
                        `Are you sure you want to delete project "${activeProject.name}"? All keywords and prompt customizations for this site will be permanently removed.`
                      )
                    ) {
                      try {
                        await deleteProject(activeProject.id);
                        showToast(`Project deleted successfully`, "success");
                      } catch (err: any) {
                        showToast(err.message, "error");
                      }
                    }
                  }}
                  className={`${
                    activeProject.is_default ? "col-span-2 sm:col-span-1" : ""
                  } w-full sm:w-auto justify-center text-xs text-rose-600 border-rose-200 hover:bg-rose-50 flex items-center space-x-1`}
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete Project</span>
                </Button>
              )}
            </div>
          </div>
        )}

        {/* ── Save Settings Bar ────────────────────────────────────── */}
        <div className="sticky bottom-2 md:bottom-4 z-20 bg-white/95 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              All settings are safely isolated to <strong>{projectName || activeProject?.name || "current project"}</strong>.
            </span>
          </div>

          <Button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-md shadow-blue-600/20 flex items-center justify-center space-x-2 transition"
          >
            {saving ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Saving Settings...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Save WordPress &amp; Schedule Settings</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
