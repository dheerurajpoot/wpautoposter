import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import { RedesignIcon } from "@/components/public/RedesignIcons";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  SITE_NAME,
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import "@/styles/public-redesign.css";

export const metadata: Metadata = buildPageMetadata({
  title: "About Us – Autonomous WordPress SEO Platform",
  description:
    "Learn how WPAutoPoster powers autonomous WordPress content operations with 6 specialized AI agents, live fact grounding, and a RankMath 85+ score guarantee.",
  path: "/about",
});

const PRINCIPLES = [
  {
    icon: "book" as const,
    title: "Factual Grounding First",
    desc: "We never sacrifice accuracy for speed. Our Stage 2 Veritas grounding agent verifies claims, live pricing, and citations before drafting begins.",
    bg: "#fdece0",
    color: "#c6510c",
  },
  {
    icon: "shield" as const,
    title: "Privacy & Tenant Isolation",
    desc: "Your WordPress Application Passwords and AI keys are encrypted with strict tenant isolation. We never sell data or train models on private content.",
    bg: "#eaf9ef",
    color: "#15803d",
  },
  {
    icon: "trend" as const,
    title: "Uncompromising SEO Quality",
    desc: "From focus keyword placement and heading IDs to sub-155 character meta descriptions and sub-100 KB WebP visuals, every post clears 8 QA gates.",
    bg: "#eef4ff",
    color: "#2563eb",
  },
];

const STANDARD_ITEMS = [
  {
    title: "6-Stage Multi-Agent Orchestration",
    desc: "Orion, Veritas, Minerva, DaVinci, Aegis, and Hermes collaborate sequentially from keyword intake to live REST dispatch.",
  },
  {
    title: "Native RankMath 85+ Guarantee",
    desc: "Direct WordPress REST API integration registers focus keywords, schema FAQs, and verified 85+ scores without installing any bloated plugin.",
  },
  {
    title: "AI Studio WebP Visuals (< 100 KB)",
    desc: "Clean 1600×900 hero images free of text artifacts, compressed for Core Web Vitals, and automatically bound with SEO alt text.",
  },
  {
    title: "Autonomous 24/7 Drip Scheduling",
    desc: "Set daily quotas and timezones across 1 to 25 WordPress sites—your editorial calendar publishes seamlessly while you sleep.",
  },
];

export default function AboutPage() {
  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About ${SITE_NAME}`,
    url: `${SITE_URL}/about`,
    mainEntity: buildOrganizationJsonLd(),
  };

  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ]);

  return (
    <div className="wp-public-site">
      <JsonLd data={[aboutSchema, breadcrumbs]} />
      <PublicNavbar />

      <main id="top">
        {/* ── EDITORIAL HERO ───────────────────────────────────────────────── */}
        <section className="sub-hero sec-grid">
          <div className="wrap">
            <span className="ey">
              <RedesignIcon name="spark" />
              <span>Our Mission &amp; Vision</span>
            </span>
            <h1>
              Building the Future of <span className="hl">Autonomous SEO</span>
            </h1>
            <p>
              We built WPAutoPoster to solve a critical publishing problem: the web is flooded with shallow,
              unformatted AI filler that never ranks. Creators and agencies deserve real, fact-grounded content
              operations that publish cleanly to WordPress.
            </p>
          </div>
        </section>

        {/* ── STORY & AUTOPILOT STANDARD ───────────────────────────────────── */}
        <section>
          <div className="wrap">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
                gap: 24,
                alignItems: "stretch",
              }}
            >
              {/* Left Narrative Card */}
              <div className="ed-card" style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <span className="ey" style={{ alignSelf: "flex-start", marginBottom: 14 }}>
                  <RedesignIcon name="layers" />
                  <span>The Problem</span>
                </span>
                <h2 style={{ fontSize: "clamp(24px, 3vw, 32px)", fontWeight: 800, marginBottom: 14 }}>
                  Why 95% of Generic AI Content Fails to Rank on Google
                </h2>
                <p style={{ color: "var(--mute)", fontSize: 14.5, margin: "0 0 12px", lineHeight: 1.65 }}>
                  Most AI writing tools spit out a raw wall of markdown stuffed with repetitive clichés. They don&apos;t
                  verify live numbers, they don&apos;t craft compressed featured visuals, and they leave you stuck
                  copy-pasting into WordPress and fixing RankMath warnings by hand.
                </p>
                <p style={{ color: "var(--mute)", fontSize: 14.5, margin: "0 0 20px", lineHeight: 1.65 }}>
                  Publishers still burn 45+ minutes per article formatting headings, writing meta tags, hunting for
                  stock images, and scheduling drafts. That isn&apos;t automation—it&apos;s manual labor with extra
                  steps.
                </p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: 10,
                    paddingTop: 16,
                    borderTop: "1px solid var(--line)",
                  }}
                >
                  <div
                    style={{
                      background: "var(--bg)",
                      border: "1px solid var(--line)",
                      borderRadius: 12,
                      padding: "10px 12px",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: '"Bricolage Grotesque", sans-serif',
                        fontWeight: 800,
                        fontSize: 22,
                        color: "var(--orange-ink)",
                      }}
                    >
                      6 Agents
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--mute)", fontWeight: 600 }}>Specialized Pipeline</div>
                  </div>
                  <div
                    style={{
                      background: "var(--bg)",
                      border: "1px solid var(--line)",
                      borderRadius: 12,
                      padding: "10px 12px",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: '"Bricolage Grotesque", sans-serif',
                        fontWeight: 800,
                        fontSize: 22,
                        color: "var(--emerald)",
                      }}
                    >
                      85+
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--mute)", fontWeight: 600 }}>RankMath Guarantee</div>
                  </div>
                  <div
                    style={{
                      background: "var(--bg)",
                      border: "1px solid var(--line)",
                      borderRadius: 12,
                      padding: "10px 12px",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: '"Bricolage Grotesque", sans-serif',
                        fontWeight: 800,
                        fontSize: 22,
                        color: "var(--blue)",
                      }}
                    >
                      0 Plugins
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--mute)", fontWeight: 600 }}>Pure WP REST API</div>
                  </div>
                </div>
              </div>

              {/* Right Dark Standard Card */}
              <div className="ed-dark-card">
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "4px 11px",
                    borderRadius: 99,
                    background: "rgba(242, 122, 46, 0.18)",
                    border: "1px solid rgba(242, 122, 46, 0.42)",
                    color: "#ffba8c",
                    font: '700 10.5px "JetBrains Mono", monospace',
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    marginBottom: 14,
                  }}
                >
                  <RedesignIcon name="bolt" />
                  <span>The WPAutoPoster Standard</span>
                </div>
                <h3 style={{ fontSize: 23, fontWeight: 800, marginBottom: 16 }}>
                  Engineered for Real Organic Growth
                </h3>
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
                  {STANDARD_ITEMS.map((item) => (
                    <li
                      key={item.title}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 11,
                        padding: "11px 13px",
                        borderRadius: 13,
                        background: "rgba(255, 255, 255, 0.045)",
                        border: "1px solid rgba(255, 255, 255, 0.09)",
                      }}
                    >
                      <span
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 99,
                          background: "rgba(22, 163, 74, 0.22)",
                          color: "#6ee7b7",
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                          marginTop: 2,
                          fontSize: 12,
                        }}
                      >
                        <RedesignIcon name="check" />
                      </span>
                      <div>
                        <strong style={{ display: "block", fontSize: 13.8, color: "#fff", marginBottom: 2 }}>
                          {item.title}
                        </strong>
                        <span style={{ fontSize: 12.6, color: "#bac7db", lineHeight: 1.48 }}>{item.desc}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ── CORE PRINCIPLES ──────────────────────────────────────────────── */}
        <section className="sec-grid">
          <div className="wrap">
            <div className="hd">
              <span className="ey">
                <RedesignIcon name="shield" />
                <span>Our Principles</span>
              </span>
              <h2>What Drives Every Line of Code We Ship</h2>
              <p>Built by SEO engineers and publishers who refuse to compromise between scale and ranking quality.</p>
            </div>

            <div className="fg">
              {PRINCIPLES.map((p) => (
                <article className="fc" key={p.title}>
                  <div className="ic" style={{ background: p.bg, color: p.color }}>
                    <RedesignIcon name={p.icon} />
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── FINAL CTA BANNER ─────────────────────────────────────────────── */}
        <section style={{ paddingTop: 20 }}>
          <div className="wrap">
            <div className="fin">
              <span className="pill">
                <RedesignIcon name="spark" />
                <span>Experience Autonomous SEO Publishing</span>
              </span>
              <h2>Scale Organic Traffic Without Manual Content Bottlenecks</h2>
              <p>
                Connect your WordPress site in 30 seconds via REST API and publish your first 3 RankMath 85+ articles
                completely free.
              </p>
              <div className="cta">
                <Link className="btn p" href="/login?mode=signup">
                  <span>Start Free Trial (3 Posts Free)</span>
                  <RedesignIcon name="arrow" />
                </Link>
                <Link className="btn" href="/contact">
                  Talk to Our Team
                </Link>
              </div>
              <div className="micro-note">
                <span>
                  <RedesignIcon name="check" />3 Free Trial Articles
                </span>
                <span>
                  <RedesignIcon name="check" />No Credit Card Required
                </span>
                <span>
                  <RedesignIcon name="check" />RankMath 85+ Guaranteed
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
