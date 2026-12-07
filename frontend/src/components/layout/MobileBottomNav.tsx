"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { useProject } from "@/context/project-context";
import { useNavBadges } from "./useNavBadges";
import {
  LayoutDashboard,
  ListTodo,
  FileCode2,
  Settings,
  LayoutGrid,
  CreditCard,
  LifeBuoy,
  User,
  ShieldCheck,
  CalendarClock,
  Users,
  LogOut,
  X,
  Zap,
  Globe,
} from "lucide-react";

const PRIMARY_TABS = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/keywords", label: "Keywords", icon: ListTodo },
  { href: "/prompts", label: "Prompts", icon: FileCode2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function MobileBottomNav() {
  const { user, logout } = useAuth();
  const { activeProject } = useProject();
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = useState(false);
  const { pendingCryptoCount, userUnreadSupport, adminUnreadSupport } = useNavBadges(user);

  // Close sheet automatically on route navigation
  useEffect(() => {
    setSheetOpen(false);
  }, [pathname]);

  // Close sheet on Escape key
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/admin") return pathname === "/admin";
    return Boolean(pathname?.startsWith(href));
  };

  const isMoreRouteActive =
    isRouteActive("/billing") ||
    isRouteActive("/support") ||
    isRouteActive("/profile") ||
    Boolean(pathname?.startsWith("/admin"));

  const totalMoreAlert =
    userUnreadSupport + (user?.role === "admin" ? pendingCryptoCount + adminUnreadSupport : 0);

  const used = user?.used_this_month || 0;
  const totalQuota = user?.monthly_quota || 0;
  const quotaPercent = user ? Math.min(100, Math.round((used / (totalQuota || 1)) * 100)) : 0;

  const accountMenus = [
    {
      href: "/billing",
      label: "Billing & Plans",
      sub: `${user?.subscription_tier || "Free"} · ${used}/${totalQuota}`,
      icon: CreditCard,
      badge: 0,
      badgeBg: "",
    },
    {
      href: "/support",
      label: "Support Center",
      sub: "Get direct help & solutions",
      icon: LifeBuoy,
      badge: userUnreadSupport,
      badgeBg: "#16a34a",
    },
    {
      href: "/profile",
      label: "Profile & Sites",
      sub: "Projects & credentials",
      icon: User,
      badge: 0,
      badgeBg: "",
    },
  ];

  const adminMenus =
    user?.role === "admin"
      ? [
          {
            href: "/admin",
            label: "Command Center",
            icon: ShieldCheck,
            badge: 0,
          },
          {
            href: "/admin/keywords",
            label: "All Schedules",
            icon: CalendarClock,
            badge: 0,
          },
          {
            href: "/admin/users",
            label: "Users & Sites",
            icon: Users,
            badge: 0,
          },
          {
            href: "/admin/subscriptions",
            label: "Subscriptions",
            icon: CreditCard,
            badge: pendingCryptoCount,
          },
          {
            href: "/admin/support",
            label: "Support Desk",
            icon: LifeBuoy,
            badge: adminUnreadSupport,
          },
        ]
      : [];

  return (
    <>
      {/* ── ANIMATED MORE MENUS BOTTOM SHEET ─────────────────────────────── */}
      {sheetOpen && (
        <div
          onClick={() => setSheetOpen(false)}
          className="md:hidden fixed inset-0 z-40 bg-[#0d1526]/65 backdrop-blur-xs wp-backdrop-fade"
          aria-hidden="true"
        />
      )}

      {sheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More navigation menus"
          className="md:hidden fixed inset-x-3 bottom-[calc(74px+env(safe-area-inset-bottom,0px))] z-50 rounded-[24px] text-white shadow-2xl overflow-hidden wp-sheet-up"
          style={{
            background: "linear-gradient(165deg, #162033 0%, #0d1526 100%)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            maxHeight: "calc(100dvh - 110px)",
          }}
        >
          {/* Sheet Header */}
          <div className="px-4 pt-3 pb-3 border-b border-white/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-xl text-white font-extrabold flex items-center justify-center text-xs shrink-0"
                style={{ background: "linear-gradient(135deg, #fb923c, #e14d2a)" }}
              >
                {user?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{user?.full_name || "Account Menu"}</div>
                <div className="text-[10.5px] text-[#93a6c0] flex items-center gap-1.5 truncate">
                  <Globe className="w-3 h-3 text-[#f27a2e] shrink-0" />
                  <span className="truncate">{activeProject?.name || "Workspace"}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              className="p-1.5 rounded-full bg-white/[0.08] hover:bg-white/15 text-[#c5d1e3] hover:text-white transition"
              aria-label="Close menu sheet"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Menu Groups */}
          <div className="p-3.5 space-y-4 overflow-y-auto max-h-[62dvh] sidebar-scrollbar">
            {/* Account & Help Section */}
            <div>
              <div className="px-1 pb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8b9bb0] font-mono">
                Account &amp; Support
              </div>
              <div className="grid grid-cols-1 gap-2">
                {accountMenus.map((item, idx) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSheetOpen(false)}
                      style={{ "--stagger": idx } as React.CSSProperties}
                      className={`wp-sheet-item flex items-center justify-between p-3 rounded-2xl border transition active:scale-[0.98] ${
                        active
                          ? "bg-[#f27a2e]/18 border-[#f27a2e]/45 text-white"
                          : "bg-white/[0.045] border-white/[0.08] text-[#d8e1ee] hover:bg-white/[0.09]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            active
                              ? "bg-[#f27a2e] text-white"
                              : "bg-white/[0.07] text-[#ffba8c]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-white leading-tight">{item.label}</div>
                          <div className="text-[11px] text-[#93a6c0] truncate">{item.sub}</div>
                        </div>
                      </div>
                      {item.badge > 0 && (
                        <span
                          className="px-2 py-0.5 rounded-full text-[10.5px] font-extrabold font-mono text-white shrink-0"
                          style={{ background: item.badgeBg || "#f27a2e" }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Admin Shortcuts (Only for Admin role) */}
            {adminMenus.length > 0 && (
              <div>
                <div className="px-1 pb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffba8c] font-mono flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#f27a2e]" />
                  <span>Admin Center</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {adminMenus.map((item, idx) => {
                    const Icon = item.icon;
                    const active = isRouteActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSheetOpen(false)}
                        style={{ "--stagger": idx + 3 } as React.CSSProperties}
                        className={`wp-sheet-item relative flex items-center gap-2.5 p-2.5 rounded-xl border transition active:scale-[0.97] ${
                          active
                            ? "bg-[#f27a2e] border-[#f27a2e] text-white"
                            : "bg-white/[0.045] border-white/[0.08] text-[#ffba8c] hover:bg-white/[0.08]"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="text-xs font-bold truncate">{item.label}</span>
                        {item.badge > 0 && (
                          <span className="ml-auto px-1.5 py-0.2 rounded-full text-[10px] font-extrabold font-mono bg-[#fbbf24] text-[#162033]">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quota + Sign Out Strip */}
            <div
              className="wp-sheet-item flex items-center justify-between gap-3 p-3 rounded-2xl bg-black/25 border border-white/[0.08]"
              style={{ "--stagger": 8 } as React.CSSProperties}
            >
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 text-[#c5d1e3] font-semibold">
                    <Zap className="w-3 h-3 text-[#f27a2e]" />
                    Monthly Quota
                  </span>
                  <span className="font-mono font-bold text-white">
                    {used}/{totalQuota}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${quotaPercent}%`,
                      background: "linear-gradient(90deg, #fbbf24, #f27a2e)",
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSheetOpen(false);
                  logout();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-300 bg-rose-500/15 border border-rose-400/25 hover:bg-rose-500/25 transition shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MOBILE APP BOTTOM NAVIGATION BAR ─────────────────────────────── */}
      <nav
        aria-label="Mobile app navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 wp-bottom-dock"
      >
        <div className="grid grid-cols-5 items-stretch h-[64px] px-1.5">
          {PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isRouteActive(tab.href) && !sheetOpen;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                onClick={() => setSheetOpen(false)}
                className="relative flex flex-col items-center justify-center gap-1 rounded-2xl transition-all duration-200 active:scale-90 select-none"
              >
                {/* Animated Top Active Indicator */}
                <span
                  className={`absolute top-0.5 h-[3px] rounded-full transition-all duration-300 ${
                    active ? "w-7 bg-[#f27a2e] opacity-100" : "w-0 bg-transparent opacity-0"
                  }`}
                />
                <span
                  className={`flex items-center justify-center w-10 h-7 rounded-full transition-all duration-200 ${
                    active
                      ? "bg-[#f27a2e]/20 text-[#ffba8c] -translate-y-0.5 scale-105"
                      : "text-[#8b9bb0]"
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </span>
                <span
                  className={`text-[10.5px] leading-none tracking-tight transition-colors ${
                    active ? "font-bold text-white" : "font-medium text-[#93a6c0]"
                  }`}
                >
                  {tab.label}
                </span>
              </Link>
            );
          })}

          {/* 5th Slot: More Menus & Account/Admin Sheet Trigger */}
          <button
            type="button"
            onClick={() => setSheetOpen((prev) => !prev)}
            aria-expanded={sheetOpen}
            aria-label="Open more menus"
            className="relative flex flex-col items-center justify-center gap-1 rounded-2xl transition-all duration-200 active:scale-90 select-none"
          >
            <span
              className={`absolute top-0.5 h-[3px] rounded-full transition-all duration-300 ${
                sheetOpen || isMoreRouteActive
                  ? "w-7 bg-[#f27a2e] opacity-100"
                  : "w-0 bg-transparent opacity-0"
              }`}
            />
            <span
              className={`relative flex items-center justify-center w-10 h-7 rounded-full transition-all duration-200 ${
                sheetOpen || isMoreRouteActive
                  ? "bg-[#f27a2e]/20 text-[#ffba8c] -translate-y-0.5 scale-105"
                  : "text-[#8b9bb0]"
              }`}
            >
              {sheetOpen ? (
                <X className="w-[18px] h-[18px]" />
              ) : (
                <LayoutGrid className="w-[18px] h-[18px]" />
              )}
              {!sheetOpen && totalMoreAlert > 0 && (
                <span className="absolute -top-0.5 right-1 w-2.5 h-2.5 rounded-full bg-[#16a34a] border-2 border-[#162033]" />
              )}
            </span>
            <span
              className={`text-[10.5px] leading-none tracking-tight transition-colors ${
                sheetOpen || isMoreRouteActive
                  ? "font-bold text-white"
                  : "font-medium text-[#93a6c0]"
              }`}
            >
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
