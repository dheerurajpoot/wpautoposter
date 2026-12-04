"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { RedesignIcon } from "./RedesignIcons";
import "@/styles/public-redesign.css";

export function PublicNavbar() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isHome = pathname === "/" || pathname === "";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const anchorHref = (hash: string) => (isHome ? hash : `/${hash}`);

  return (
    <>
      <div className="top">
        <b>NEW</b>
        <span>Autonomous Content Ops with RankMath 85+ Score Guarantee &amp; Dynamic Prompt Studio</span>
        <Link href={anchorHref("#pricing")}>Explore Plans →</Link>
      </div>

      <header className="wp-header">
        <div className="wrap">
          <Link className="logo" href={isHome ? "#top" : "/"} aria-label="WPAutoPoster Home">
            <img src="/mainlogo.png" alt="WPAutoPoster" />
          </Link>

          <nav className="desk" aria-label="Primary">
            <Link href={anchorHref("#engine")}>Engine</Link>
            <Link href={anchorHref("#how")}>ROI Calculator</Link>
            <Link href={anchorHref("#features")}>Features</Link>
            <Link href={anchorHref("#pricing")}>Pricing</Link>
            <Link href="/about" className={pathname === "/about" ? "active" : ""}>
              About
            </Link>
            <Link href="/contact" className={pathname === "/contact" ? "active" : ""}>
              Contact
            </Link>
          </nav>

          <div className="hr">
            {user ? (
              <Link className="btn p sm" href="/">
                <span>Go to Dashboard</span>
                <RedesignIcon name="arrow" />
              </Link>
            ) : (
              <>
                <Link className="signin-link" href="/login?mode=signin">
                  Sign In
                </Link>
                <Link className="btn p sm" href="/login?mode=signup">
                  <span>Start Free Trial</span>
                  <RedesignIcon name="arrow" />
                </Link>
              </>
            )}
            <button
              type="button"
              className="menu-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              <RedesignIcon name={menuOpen ? "x" : "menu"} />
            </button>
          </div>
        </div>
      </header>

      <div className={`mob-nav ${menuOpen ? "open" : ""}`} aria-label="Mobile navigation">
        <Link className="nl" href={anchorHref("#engine")} onClick={() => setMenuOpen(false)}>
          6-Stage Engine
        </Link>
        <Link className="nl" href={anchorHref("#how")} onClick={() => setMenuOpen(false)}>
          ROI Calculator
        </Link>
        <Link className="nl" href={anchorHref("#features")} onClick={() => setMenuOpen(false)}>
          Enterprise Features
        </Link>
        <Link className="nl" href={anchorHref("#pricing")} onClick={() => setMenuOpen(false)}>
          Pricing Plans
        </Link>
        <Link className="nl" href="/about" onClick={() => setMenuOpen(false)}>
          About WPAutoPoster
        </Link>
        <Link className="nl" href="/contact" onClick={() => setMenuOpen(false)}>
          Contact &amp; Support
        </Link>
        <div className="mob-cta">
          {user ? (
            <Link className="btn p" href="/" onClick={() => setMenuOpen(false)}>
              <span>Open Dashboard</span>
              <RedesignIcon name="arrow" />
            </Link>
          ) : (
            <>
              <Link className="btn p" href="/login?mode=signup" onClick={() => setMenuOpen(false)}>
                <span>Start Free Trial (3 Posts Free)</span>
                <RedesignIcon name="arrow" />
              </Link>
              <Link className="btn" href="/login?mode=signin" onClick={() => setMenuOpen(false)}>
                Sign In to Dashboard
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
