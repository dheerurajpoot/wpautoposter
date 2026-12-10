"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { useProject } from "@/context/project-context";
import { getAuthToken } from "@/lib/api";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { QuotaAlertBanner } from "@/components/dashboard/QuotaAlertBanner";
import { Menu, X, Globe, Plus, LifeBuoy } from "lucide-react";
import "@/styles/dashboard-theme.css";

function getPageMeta(pathname: string | null): { title: string; section: string } {
  if (!pathname || pathname === "/") return { title: "Publishing Overview", section: "Workspace" };
  if (pathname.startsWith("/keywords")) return { title: "Keywords Manager", section: "Publishing Studio" };
  if (pathname.startsWith("/prompts")) return { title: "Prompt Studio", section: "Publishing Studio" };
  if (pathname.startsWith("/settings")) return { title: "Connect & Settings", section: "Publishing Studio" };
  if (pathname.startsWith("/billing")) return { title: "Subscription & Billing", section: "Account" };
  if (pathname.startsWith("/support")) return { title: "Support Center", section: "Account" };
  if (pathname.startsWith("/profile")) return { title: "Account Profile & Sites", section: "Account" };
  if (pathname === "/admin") return { title: "Platform Command Center", section: "Admin Center" };
  if (pathname.startsWith("/admin/keywords")) return { title: "All Keywords & Schedules", section: "Admin Center" };
  if (pathname.startsWith("/admin/users")) return { title: "Users, Sites & Diagnostics", section: "Admin Center" };
  if (pathname.startsWith("/admin/subscriptions") || pathname.startsWith("/admin/crypto")) {
    return { title: "Subscriptions & Transactions", section: "Admin Center" };
  }
  if (pathname.startsWith("/admin/support")) return { title: "Admin Support Desk", section: "Admin Center" };
  return { title: "WPAutoPoster", section: "Dashboard" };
}

function getCleanDomain(url?: string | null): string {
  if (!url || !url.trim()) return "No site connected";
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  }
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { activeProject } = useProject();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const publicRoutes = ["/about", "/contact", "/terms", "/privacy", "/faq", "/login"];
  const isPublicRoute = publicRoutes.includes(pathname || "");
  const isHomePage = pathname === "/" || pathname === "";

  // Render public marketing & legal pages immediately in SSR HTML for crawlers and instant paint
  if (isPublicRoute) {
    return <>{children}</>;
  }

  const hasStoredToken = mounted && Boolean(getAuthToken());

  // On '/', render SSR LandingPage immediately for crawlers/visitors; only show loader when verifying an active session token
  if (loading && (!isHomePage || hasStoredToken)) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#fdf8f0" }}>
        <div className="flex flex-col items-center space-y-3">
          <img src="/favicon.png" alt="WPAutoPoster" className="w-12 h-12 rounded-2xl animate-pulse" />
          <p className="text-sm font-semibold" style={{ color: "#1d293f" }}>
            Loading WPAutoPoster...
          </p>
        </div>
      </div>
    );
  }

  if (isHomePage && !user) {
    return <>{children}</>;
  }

  if (!user) {
    return <AuthScreen />;
  }

  const pageMeta = getPageMeta(pathname);
  const isAdminRoute = pathname?.startsWith("/admin");
  const isSiteConnected = Boolean(activeProject?.wp_base_url && activeProject?.wp_api_user);

  return (
    <div className="wp-dashboard-shell h-[100dvh] max-h-[100dvh] overflow-hidden flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <header
        className="md:hidden h-14 border-b border-white/10 flex items-center justify-between px-3.5 shrink-0 z-30"
        style={{ background: "#162033" }}
      >
        <Link
          href="/"
          className="inline-flex items-center px-2 py-1 rounded-lg bg-[#fdf8f0] border border-white/70 shadow-sm"
        >
          <img src="/mainlogo.png" alt="WPAutoPoster" className="h-[20px] w-auto object-contain block" />
        </Link>

        <div className="flex items-center space-x-2">
          {activeProject && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/15 text-[11px] text-[#d8e1ee] border border-white/15 max-w-[145px] truncate transition"
              title="Switch website project"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  isSiteConnected ? "bg-[#22c55e]" : "bg-[#f27a2e]"
                }`}
              />
              <span className="truncate font-medium">{activeProject.name}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="p-2 text-[#d8e1ee] hover:text-white hover:bg-white/10 rounded-lg transition active:scale-95"
            aria-label={mobileMenuOpen ? "Close navigation drawer" : "Open navigation drawer"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Backdrop Overlay (z-40 sits strictly BELOW Sidebar z-50) */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-[#0d1526]/70 backdrop-blur-xs z-40 md:hidden wp-backdrop-fade"
          aria-hidden="true"
        />
      )}

      {/* Persistent Docked Sidebar (z-50 on mobile slide drawer, z-20 relative on desktop) */}
      <Sidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 min-w-0 flex flex-col wp-dashboard-main overflow-hidden">
        {/* Sleek Contextual Desktop Top Bar */}
        <div
          className="hidden md:flex items-center justify-between px-6 lg:px-8 h-14 shrink-0 z-20"
          style={{
            background: "rgba(253, 248, 240, 0.85)",
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid rgba(29, 41, 63, 0.08)",
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full font-mono"
              style={
                isAdminRoute
                  ? { background: "#fdece0", color: "#c6510c" }
                  : { background: "#ffffff", color: "#5a6578", border: "1px solid rgba(29,41,63,0.1)" }
              }
            >
              {pageMeta.section}
            </span>
            <span className="text-sm font-extrabold text-[#1d293f] truncate">{pageMeta.title}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeProject && !isAdminRoute && (
              <Link
                href="/settings"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#1d293f]/10 hover:border-[#f27a2e]/40 text-xs transition shadow-2xs"
                title="Manage active WordPress site"
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isSiteConnected ? "bg-[#16a34a]" : "bg-[#f27a2e]"
                  }`}
                />
                <Globe className="w-3.5 h-3.5 text-[#5a6578]" />
                <span className="font-semibold text-[#1d293f] max-w-[160px] truncate">
                  {getCleanDomain(activeProject.wp_base_url)}
                </span>
              </Link>
            )}

            {!isAdminRoute && (
              <>
                <Link
                  href="/keywords"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white bg-[#2563eb] hover:bg-[#1d4ed8] transition shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Keywords</span>
                </Link>
                <Link
                  href="/support"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#1d293f] bg-white hover:bg-[#fdece0]/60 border border-[#1d293f]/10 hover:border-[#f27a2e]/40 transition"
                >
                  <LifeBuoy className="w-3.5 h-3.5 text-[#f27a2e]" />
                  <span>Help</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Independently Scrollable Workspace Content (extra bottom padding on mobile for bottom dock) */}
        <main className="flex-1 min-w-0 overflow-y-auto p-4 pb-24 sm:p-6 sm:pb-24 md:pb-8 lg:p-8">
          <QuotaAlertBanner />
          {children}
        </main>
      </div>

      {/* Native-Style Mobile Bottom Navigation Dock + Expandable Menus Sheet */}
      <MobileBottomNav />
    </div>
  );
}
