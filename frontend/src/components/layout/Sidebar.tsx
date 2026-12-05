"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { apiFetch } from "@/lib/api";
import { ProjectSwitcher } from "./ProjectSwitcher";
import {
  LayoutDashboard,
  ListTodo,
  FileCode2,
  Settings,
  CreditCard,
  ShieldCheck,
  Users,
  CalendarClock,
  LifeBuoy,
  LogOut,
  X,
  ArrowUpRight,
} from "lucide-react";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
}

export function Sidebar({ isOpen = false, onClose, className = "" }: SidebarProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [pendingCryptoCount, setPendingCryptoCount] = useState<number>(0);
  const [userUnreadSupport, setUserUnreadSupport] = useState<number>(0);
  const [adminUnreadSupport, setAdminUnreadSupport] = useState<number>(0);

  useEffect(() => {
    const refreshBadges = () => {
      if (!user) return;
      apiFetch<{ unreadCount?: number }>("/api/dashboard/support/tickets")
        .then((data) => setUserUnreadSupport(data?.unreadCount || 0))
        .catch(() => {});

      if (user.role === "admin") {
        apiFetch<any>("/api/admin/crypto/pending")
          .then((data) => setPendingCryptoCount(data?.payments?.length || data?.pending?.length || 0))
          .catch(() => {});
        apiFetch<{ stats?: { unreadByAdmin?: number } }>("/api/admin/support/tickets")
          .then((data) => setAdminUnreadSupport(data?.stats?.unreadByAdmin || 0))
          .catch(() => {});
      }
    };

    refreshBadges();
    if (typeof window !== "undefined") {
      window.addEventListener("support-updated", refreshBadges);
      return () => window.removeEventListener("support-updated", refreshBadges);
    }
  }, [user]);

  const used = user?.used_this_month || 0;
  const totalQuota = user?.monthly_quota || 0;
  const quotaPercent = user ? Math.min(100, Math.round((used / (totalQuota || 1)) * 100)) : 0;

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    if (path === "/admin") return pathname === "/admin";
    return pathname?.startsWith(path);
  };

  const navLinkClass = (active: boolean) =>
    `group relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-150 ${
      active
        ? "bg-[#f27a2e]/15 text-white border border-[#f27a2e]/35 shadow-sm"
        : "text-[#bac7db] border border-transparent hover:bg-white/[0.06] hover:text-white"
    }`;

  const adminNavLinkClass = (active: boolean) =>
    `group relative w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-semibold transition-all duration-150 ${
      active
        ? "bg-[#f27a2e] text-white shadow-md shadow-[#f27a2e]/25"
        : "text-[#ffba8c]/90 hover:bg-white/[0.06] hover:text-white"
    }`;

  return (
    <aside
      className={`wp-sidebar-surface text-[#d8e1ee] flex flex-col justify-between border-r border-white/10 z-30 select-none ${
        isOpen
          ? "fixed inset-y-0 left-0 w-72 max-w-[85vw] h-full shadow-2xl flex md:relative md:w-[264px] md:h-screen md:shadow-none"
          : "hidden md:flex md:w-[264px] md:h-screen md:shrink-0"
      } ${className}`}
    >
      <div className="flex flex-col min-h-0 flex-1">
        {/* Brand Header */}
        <div className="px-4 py-3.5 border-b border-white/[0.08] flex items-center justify-between shrink-0 gap-2">
          <Link
            href="/"
            onClick={onClose}
            className="inline-flex items-center px-2.5 py-1.5 rounded-xl bg-[#fdf8f0] border border-white/70 shadow-md hover:-translate-y-0.5 transition-transform"
            aria-label="WPAutoPoster Home"
          >
            <img src="/mainlogo.png" alt="WPAutoPoster" className="h-[22px] w-auto object-contain block" />
          </Link>

          <div className="flex items-center gap-1.5">
            <span
              className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase tracking-wider font-mono"
              style={{
                background: "rgba(22, 163, 74, 0.16)",
                border: "1px solid rgba(110, 231, 183, 0.3)",
                color: "#6ee7b7",
              }}
              title="6 AI Publishing Agents Operational"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
              LIVE
            </span>
            {onClose && (
              <button
                onClick={onClose}
                className="md:hidden p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Multi-Project Switcher */}
        <div className="border-b border-white/[0.08] bg-black/15">
          <ProjectSwitcher />
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3.5 space-y-5 sidebar-scrollbar">
          {/* Publishing Workspace Group */}
          <div className="space-y-1">
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8b9bb0] font-mono">
              Publishing Studio
            </div>

            <Link href="/" onClick={onClose} className={navLinkClass(isActive("/"))}>
              {isActive("/") && (
                <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#f27a2e]" />
              )}
              <div className="flex items-center space-x-2.5">
                <LayoutDashboard className={`w-4 h-4 ${isActive("/") ? "text-[#ffba8c]" : "text-[#8b9bb0] group-hover:text-white"}`} />
                <span>Overview</span>
              </div>
            </Link>

            <Link href="/keywords" onClick={onClose} className={navLinkClass(isActive("/keywords"))}>
              {isActive("/keywords") && (
                <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#f27a2e]" />
              )}
              <div className="flex items-center space-x-2.5">
                <ListTodo className={`w-4 h-4 ${isActive("/keywords") ? "text-[#ffba8c]" : "text-[#8b9bb0] group-hover:text-white"}`} />
                <span>Keywords Manager</span>
              </div>
            </Link>

            <Link href="/prompts" onClick={onClose} className={navLinkClass(isActive("/prompts"))}>
              {isActive("/prompts") && (
                <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#f27a2e]" />
              )}
              <div className="flex items-center space-x-2.5">
                <FileCode2 className={`w-4 h-4 ${isActive("/prompts") ? "text-[#ffba8c]" : "text-[#8b9bb0] group-hover:text-white"}`} />
                <span>Prompt Studio</span>
              </div>
            </Link>

            <Link href="/settings" onClick={onClose} className={navLinkClass(isActive("/settings"))}>
              {isActive("/settings") && (
                <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#f27a2e]" />
              )}
              <div className="flex items-center space-x-2.5">
                <Settings className={`w-4 h-4 ${isActive("/settings") ? "text-[#ffba8c]" : "text-[#8b9bb0] group-hover:text-white"}`} />
                <span>Connect &amp; Settings</span>
              </div>
            </Link>
          </div>

          {/* Account & Help Group */}
          <div className="space-y-1">
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8b9bb0] font-mono">
              Account &amp; Help
            </div>

            <Link href="/billing" onClick={onClose} className={navLinkClass(isActive("/billing"))}>
              {isActive("/billing") && (
                <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#f27a2e]" />
              )}
              <div className="flex items-center space-x-2.5">
                <CreditCard className={`w-4 h-4 ${isActive("/billing") ? "text-[#ffba8c]" : "text-[#8b9bb0] group-hover:text-white"}`} />
                <span>Subscription &amp; Billing</span>
              </div>
            </Link>

            <Link href="/support" onClick={onClose} className={navLinkClass(isActive("/support"))}>
              {isActive("/support") && (
                <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#f27a2e]" />
              )}
              <div className="flex items-center space-x-2.5">
                <LifeBuoy className={`w-4 h-4 ${isActive("/support") ? "text-[#ffba8c]" : "text-[#8b9bb0] group-hover:text-white"}`} />
                <span>Support Center</span>
              </div>
              {userUnreadSupport > 0 && (
                <span className="px-2 py-0.5 text-[10.5px] bg-[#16a34a] text-white font-bold rounded-full font-mono">
                  {userUnreadSupport}
                </span>
              )}
            </Link>
          </div>

          {/* ADMIN SECTION */}
          {user?.role === "admin" && (
            <div className="pt-4 border-t border-white/[0.08] space-y-1">
              <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffba8c] font-mono flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#f27a2e]" />
                <span>Admin Center</span>
              </div>

              <Link href="/admin" onClick={onClose} className={adminNavLinkClass(isActive("/admin"))}>
                <div className="flex items-center space-x-2.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Command Center</span>
                </div>
              </Link>

              <Link href="/admin/keywords" onClick={onClose} className={adminNavLinkClass(isActive("/admin/keywords"))}>
                <div className="flex items-center space-x-2.5">
                  <CalendarClock className="w-4 h-4" />
                  <span>Keywords &amp; Schedules</span>
                </div>
              </Link>

              <Link href="/admin/users" onClick={onClose} className={adminNavLinkClass(isActive("/admin/users"))}>
                <div className="flex items-center space-x-2.5">
                  <Users className="w-4 h-4" />
                  <span>Users &amp; Sites</span>
                </div>
              </Link>

              <Link
                href="/admin/subscriptions"
                onClick={onClose}
                className={adminNavLinkClass(isActive("/admin/subscriptions") || isActive("/admin/crypto"))}
              >
                <div className="flex items-center space-x-2.5">
                  <CreditCard className="w-4 h-4" />
                  <span>Subscriptions</span>
                </div>
                {pendingCryptoCount > 0 && (
                  <span className="px-2 py-0.5 text-[10.5px] bg-[#fbbf24] text-[#162033] font-extrabold rounded-full font-mono">
                    {pendingCryptoCount}
                  </span>
                )}
              </Link>

              <Link href="/admin/support" onClick={onClose} className={adminNavLinkClass(isActive("/admin/support"))}>
                <div className="flex items-center space-x-2.5">
                  <LifeBuoy className="w-4 h-4" />
                  <span>Support Desk</span>
                </div>
                {adminUnreadSupport > 0 && (
                  <span className="px-2 py-0.5 text-[10.5px] bg-[#162033] text-[#ffba8c] font-extrabold rounded-full font-mono border border-[#f27a2e]/50">
                    {adminUnreadSupport}
                  </span>
                )}
              </Link>
            </div>
          )}
        </nav>
      </div>

      {/* User Footer Profile & Monthly Quota */}
      <div className="p-3.5 border-t border-white/[0.08] bg-black/20 shrink-0 space-y-2.5">
        {/* Quota Card */}
        <div
          className="rounded-xl p-3 text-xs"
          style={{
            background: "rgba(255, 255, 255, 0.045)",
            border: "1px solid rgba(255, 255, 255, 0.09)",
          }}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-[#bac7db]">Monthly Articles</span>
            <span className="text-[11.5px] font-bold text-white font-mono">
              {used} / {totalQuota}
            </span>
          </div>
          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${quotaPercent}%`,
                background:
                  quotaPercent >= 95
                    ? "#ef4444"
                    : quotaPercent >= 75
                    ? "#f59e0b"
                    : "linear-gradient(90deg, #fbbf24, #f27a2e)",
              }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[10.5px]">
            <span className="text-[#8b9bb0] capitalize font-medium">
              {user?.subscription_tier || "Free"} Plan
            </span>
            <Link
              href="/billing"
              onClick={onClose}
              className="inline-flex items-center gap-0.5 font-bold text-[#ffba8c] hover:text-white transition"
            >
              <span>{quotaPercent >= 80 ? "Upgrade" : "Plans"}</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* User Profile & Sign Out */}
        <div className="flex items-center justify-between gap-1.5">
          <Link
            href="/profile"
            onClick={onClose}
            className={`flex items-center space-x-2.5 p-2 rounded-xl transition-all flex-1 min-w-0 group ${
              isActive("/profile")
                ? "bg-[#f27a2e]/15 text-white border border-[#f27a2e]/40"
                : "hover:bg-white/[0.06] text-slate-200 border border-transparent"
            }`}
            title="View & Edit My Profile"
          >
            <div
              className="w-8 h-8 rounded-xl text-white font-extrabold flex items-center justify-center text-xs shadow-sm shrink-0 group-hover:scale-105 transition-transform"
              style={{ background: "linear-gradient(135deg, #fb923c, #e14d2a)" }}
            >
              {user?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="truncate min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate group-hover:text-[#ffba8c] transition-colors">
                {user?.full_name || "User"}
              </div>
              <div className="text-[10.5px] text-[#8b9bb0] truncate flex items-center gap-1">
                <span>Account &amp; Sites</span>
                {user?.role === "admin" && <span className="text-[#ffba8c] font-bold">• Admin</span>}
              </div>
            </div>
          </Link>
          <button
            onClick={logout}
            title="Sign Out"
            aria-label="Sign Out"
            className="p-2 text-[#8b9bb0] hover:text-rose-400 hover:bg-white/[0.06] rounded-xl transition shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
