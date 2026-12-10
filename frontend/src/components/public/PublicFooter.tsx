"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { RedesignIcon } from "./RedesignIcons";
import "@/styles/public-redesign.css";

interface PublicFooterProps {
  onJumpStage?: (stageIdx: number) => void;
}

const AGENT_STATUS = [
  { name: "01 · Orion (Keyword Intel)", time: "2.4s · OK" },
  { name: "02 · Veritas (Fact Grounding)", time: "6.8s · OK" },
  { name: "03 · Minerva (Content Engine)", time: "18.2s · OK" },
  { name: "04 · DaVinci (AI Art Studio)", time: "9.6s · OK" },
  { name: "05 · Aegis (8 QA Gates)", time: "3.9s · OK" },
  { name: "06 · Hermes (WP REST)", time: "3.1s · OK" },
];

const STAGE_LINKS = [
  { num: "01", label: "Keyword Intel" },
  { num: "02", label: "Fact Research" },
  { num: "03", label: "Content Engine" },
  { num: "04", label: "AI Art Studio" },
  { num: "05", label: "8 QA Gates" },
  { num: "06", label: "WP Publishing" },
];

export function PublicFooter({ onJumpStage }: PublicFooterProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/" || pathname === "";

  const [agentsOpen, setAgentsOpen] = useState(false);
  const [newsEmail, setNewsEmail] = useState("");
  const [newsSuccess, setNewsSuccess] = useState("");

  const anchorHref = (hash: string) => (isHome ? hash : `/${hash}`);


  const handleStageClick = (idx: number) => {
    if (onJumpStage) {
      onJumpStage(idx);
      const el = document.getElementById("engine");
      if (el) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
    } else {
      router.push("/#engine");
    }
  };

  const handleNewsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const em = newsEmail.trim();
    if (!em) return;
    setNewsSuccess(`Subscribed ${em}! Your weekly RankMath & prompt pack is on the way.`);
    setNewsEmail("");
  };

  const handleBackToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="ft-top">
          <div>
            <Link className="ft-brand-logo" href={isHome ? "#top" : "/"} aria-label="WPAutoPoster Home">
              <img src="/mainlogo.png" alt="WPAutoPoster" />
            </Link>
            <p className="ft-desc">
              Autonomous WordPress SEO publishing engine with RankMath 85+ scoring, live fact grounding, and WebP visual automation.
            </p>
            <button
              className="ft-status-btn"
              type="button"
              aria-expanded={agentsOpen}
              onClick={() => setAgentsOpen((prev) => !prev)}
            >
              <span className="dot" />
              <span>All 6 AI Agents Operational</span>
              <span className="ft-chev">
                <RedesignIcon name="chevR" />
              </span>
            </button>
            <div className={`ft-agents-pop ${agentsOpen ? "open" : ""}`} role="region" aria-label="Agent pipeline health">
              {AGENT_STATUS.map((agent) => (
                <div className="ft-ag-row" key={agent.name}>
                  <strong>{agent.name}</strong>
                  <span>{agent.time}</span>
                </div>
              ))}
            </div>
            <div className="ft-actions">
              
              <Link className="ft-pill-btn" href="/login?mode=signup">
                <RedesignIcon name="spark" />
                <span>3 Free Articles</span>
              </Link>
            </div>
          </div>

          <div className="ft-col">
            <h4>Platform</h4>
            <ul className="ft-list">
              <li>
                <Link href={anchorHref("#engine")}>6-Stage Engine</Link>
              </li>
              <li>
                <Link href={anchorHref("#how")}>ROI Calculator</Link>
              </li>
              <li>
                <Link href={anchorHref("#features")}>Enterprise Features</Link>
              </li>
              <li>
                <Link href={anchorHref("#compare")}>Compare Alternatives</Link>
              </li>
              <li>
                <Link href={anchorHref("#pricing")}>Pricing Plans</Link>
              </li>
              <li>
                <Link href="/about">About Us</Link>
              </li>
              <li>
                <Link href="/faq">FAQ &amp; Help</Link>
              </li>
              <li>
                <Link href="/contact">Contact &amp; Support</Link>
              </li>
            </ul>
          </div>

          <div className="ft-col">
            <h4>Jump to Stage</h4>
            <ul className="ft-list">
              {STAGE_LINKS.map((st, idx) => (
                <li key={st.num}>
                  <button type="button" onClick={() => handleStageClick(idx)}>
                    <span className="st-num">{st.num}</span>
                    {st.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="ft-sub-card">
            <span className="ft-sub-ey">
              <RedesignIcon name="spark" />
              <span>WEEKLY SEO DISPATCH</span>
            </span>
            <h3>Get Autonomous SEO Playbooks</h3>
            <p>Weekly RankMath 85+ checklists, prompt studio templates, and WordPress REST automation tips.</p>
            <form className="ft-input-row" onSubmit={handleNewsSubmit}>
              <input
                type="email"
                required
                value={newsEmail}
                onChange={(e) => setNewsEmail(e.target.value)}
                placeholder="you@yourdomain.com"
                aria-label="Email address for SEO updates"
              />
              <button className="btn p sm" type="submit">
                Subscribe
              </button>
            </form>
            <div className="ft-sub-perks">
              <span>
                <RedesignIcon name="check" />1 email/week
              </span>
              <span>
                <RedesignIcon name="check" />Prompt packs
              </span>
              <span>
                <RedesignIcon name="check" />No spam
              </span>
            </div>
            {newsSuccess && <div className="ft-news-ok">{newsSuccess}</div>}
          </div>
        </div>

        <div className="ft-bottom">
          <span>© {new Date().getFullYear()} WPAutoPoster · wpautoposter.com · Built for WordPress REST API</span>
          <div className="ft-bottom-links">
            <Link href="/about">About</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/llms.txt">LLMs.txt</Link>
            <Link href="/login?mode=signin">Dashboard Sign In</Link>
            <Link href="/login?mode=signup">Free Trial</Link>
            <button className="ft-top-btn" type="button" onClick={handleBackToTop}>
              <span>Back to top</span>
              <RedesignIcon name="arrow" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
