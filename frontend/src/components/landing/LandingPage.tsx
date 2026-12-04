"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import { RedesignIcon, RedesignIconName } from "@/components/public/RedesignIcons";
import "@/styles/public-redesign.css";

interface StageItem {
  a: string;
  r: string;
  i: RedesignIconName;
  cat: string;
  inOut: [string, string];
  trace: string[];
  t: string;
  d: string;
  ops: string[];
  tm: string;
  u: string;
  h: string;
  bdLabel: string;
  bdVal: string;
  url: string;
  tt: string;
  tx: string;
  m: [string, string][];
  f: string;
}

const STAGES: StageItem[] = [
  {
    a: "Orion",
    r: "Keyword Intel",
    i: "search",
    cat: "Intelligence",
    inOut: ["Raw Keyword", "Cluster JSON"],
    trace: ["SERP Parsed", "Intent Mapped", "12 Terms Queued"],
    t: "Keyword Intelligence & SERP Analysis",
    d: "Reads live search results for each keyword, maps search intent, and clusters related long-tail terms for a rankable topic.",
    ops: [
      "Search intent and SERP gap analysis",
      "Long-tail keyword clustering",
      "Duplicate topic check across your site",
    ],
    tm: "2.4s",
    u: "telemetry://stage-1.keyword_map",
    h: "// KEYWORD CLUSTER MAP",
    bdLabel: "Intent:",
    bdVal: "Commercial",
    url: "primary: best crm software small business",
    tt: "12 related terms clustered from live SERP",
    tx: "Search volume 8.1K/mo · Difficulty 34 · Top 10 average 2,100 words.",
    m: [
      ["PRIMARY", "best crm software…"],
      ["CLUSTERS", "12 queued"],
      ["SOURCE", "SERP + Auto"],
    ],
    f: "Stage 01 Verified · Autonomous",
  },
  {
    a: "Veritas",
    r: "Fact Research",
    i: "book",
    cat: "Research",
    inOut: ["Cluster JSON", "Verified Pack"],
    trace: ["14 URLs Fetched", "41 Facts Checked", "Citations Locked"],
    t: "Fact Research & Source Grounding",
    d: "Collects verified facts, pricing, and statistics from live pages before writing so drafts stay grounded.",
    ops: [
      "Live source collection and citations",
      "Pricing and statistic verification",
      "Hallucination guard on every claim",
    ],
    tm: "6.8s",
    u: "telemetry://stage-2.research_pack",
    h: "// RESEARCH PACK",
    bdLabel: "Verified:",
    bdVal: "41/41",
    url: "sources: 14 pages · 3 official pricing tables",
    tt: "Verified facts ready for drafting",
    tx: "Plan prices, free tiers, and limits confirmed against vendor pages from this week.",
    m: [
      ["SOURCES", "14 verified"],
      ["CLAIMS", "41 checked"],
      ["FRESHNESS", "< 7 days"],
    ],
    f: "Stage 02 Verified · Autonomous",
  },
  {
    a: "Minerva",
    r: "Content Engine",
    i: "pen",
    cat: "Writing",
    inOut: ["Verified Pack", "Article Draft"],
    trace: ["Outline Built", "Draft Streamed", "Anti-Fluff Pass"],
    t: "Long-Form Content Engine",
    d: "Drafts an in-depth article in your chosen brand voice with H2/H3 structure, keyword intro, and schema FAQs.",
    ops: [
      "Tone presets and custom brand voice",
      "Dedicated anti-fluff editing pass",
      "FAQ section built for JSON-LD schema",
    ],
    tm: "18.2s",
    u: "telemetry://stage-3.draft",
    h: "// DRAFT OUTPUT",
    bdLabel: "Words:",
    bdVal: "2,480",
    url: "tone: professional · 9 sections · 6 FAQs",
    tt: "Best CRM Software for Small Business 2026",
    tx: "Focus keyword placed in first 100 words. Repetitive phrasing stripped in edit pass.",
    m: [
      ["WORDS", "2,480"],
      ["HEADINGS", "9 H2 / 14 H3"],
      ["FLUFF", "Low"],
    ],
    f: "Stage 03 Verified · Autonomous",
  },
  {
    a: "DaVinci",
    r: "AI Art Studio",
    i: "img",
    cat: "Imaging",
    inOut: ["Article Context", "82 KB WebP"],
    trace: ["Prompt Synthesized", "Art Rendered", "WebP Compressed"],
    t: "AI Featured Image Studio",
    d: "Generates a clean hero image free of text artifacts, compresses it under 100 KB as WebP, and attaches alt text.",
    ops: [
      "High-resolution hero image generation",
      "WebP compression under 100 KB",
      "SEO alt text written from article topic",
    ],
    tm: "9.6s",
    u: "telemetry://stage-4.featured_image",
    h: "// IMAGE PAYLOAD",
    bdLabel: "Size:",
    bdVal: "82 KB",
    url: "format: webp · 1600 × 900",
    tt: "Featured image generated & compressed",
    tx: "No text artifacts detected. Alt: “Small business owner comparing CRM dashboards.”",
    m: [
      ["FORMAT", "WebP"],
      ["SIZE", "82 KB"],
      ["TEXT CHECK", "Clean"],
    ],
    f: "Stage 04 Verified · Autonomous",
  },
  {
    a: "Aegis",
    r: "8 QA Gates",
    i: "shield",
    cat: "Quality",
    inOut: ["Full Payload", "Score 91/100"],
    trace: ["Density Checked", "Meta Verified", "8/8 Gates Passed"],
    t: "Eight-Gate Quality Control",
    d: "Every draft must pass 8 fail-closed checks for keywords, links, readability, meta length, and facts before publishing.",
    ops: [
      "Meta description under 155 characters",
      "Heading IDs, keyword & readability checks",
      "Fail-closed: no pass, no publish",
    ],
    tm: "3.9s",
    u: "telemetry://stage-5.qa_report",
    h: "// QA REPORT",
    bdLabel: "Gates:",
    bdVal: "8/8",
    url: "rankmath_preview: 91/100",
    tt: "All eight quality gates cleared",
    tx: "Keyword density, heading IDs, internal links, and reading level inside target ranges.",
    m: [
      ["GATES", "8 / 8"],
      ["RANKMATH", "91 / 100"],
      ["STATUS", "Cleared"],
    ],
    f: "Stage 05 Verified · Autonomous",
  },
  {
    a: "Hermes",
    r: "WP Publishing",
    i: "bolt",
    cat: "Publishing",
    inOut: ["Verified Bundle", "Live WP Post"],
    trace: ["REST Auth OK", "Media Attached", "Post #1042 Live"],
    t: "WordPress REST API & RankMath 85+",
    d: "Publishes securely via official WordPress REST API. Attaches image, categories, FAQ JSON-LD, and RankMath meta.",
    ops: [
      "Secure REST API connection (no plugin)",
      "Native RankMath focus keyword & meta",
      "Automated drip schedule or instant publish",
    ],
    tm: "3.1s",
    u: "telemetry://stage-6.live_payload",
    h: "// WORDPRESS REST DISPATCH",
    bdLabel: "RankMath:",
    bdVal: "91/100",
    url: "https://yourblog.com/best-crm-software-small-business-2026/",
    tt: "Best CRM Software for Small Business 2026: Guide & Pricing",
    tx: "Compare the 5 best CRM platforms for small businesses in 2026—pricing, free tiers, and ROI.",
    m: [
      ["FOCUS KW", "best crm software…"],
      ["POST ID", "#1042 (Live)"],
      ["AUTH", "REST + App Pass"],
    ],
    f: "Stage 06 Verified · Autonomous",
  },
];

const TICKER_MESSAGES = [
  <React.Fragment key="t0">
    Published on tech site: <b>“10 Best Noise Canceling Headphones 2026”</b> · RankMath: <em>91/100</em> · 2,480 words in 42s
  </React.Fragment>,
  <React.Fragment key="t1">
    Agency site queued <b>“Best CRM Software for Small Business 2026”</b> · Drip slot <em>Tomorrow 9:30 AM</em>
  </React.Fragment>,
  <React.Fragment key="t2">
    Fact-check passed on <b>“How to Choose a Standing Desk”</b> · 14 sources verified · RankMath: <em>88/100</em>
  </React.Fragment>,
];

const ROI_PRESETS: [number, string][] = [
  [30, "30/mo · Starter"],
  [100, "100/mo · Pro"],
  [300, "300/mo · Agency"],
];

const FEATURES: {
  icon: RedesignIconName;
  title: string;
  desc: string;
  bg: string;
  color: string;
}[] = [
  {
    icon: "trend",
    title: "RankMath 85+ SEO Guarantee",
    desc: "Attaches focus keywords, writes meta descriptions under 155 chars, adds heading IDs, and logs the 85+ score in WordPress meta.",
    bg: "#fdece0",
    color: "#c6510c",
  },
  {
    icon: "shield",
    title: "Multi-Stage Anti-Fluff Engine",
    desc: "Dedicated edit pass strips repetitive phrasing and filler. Places focus keywords in the opening 100 words with H2/H3s and FAQs.",
    bg: "#eaf9ef",
    color: "#15803d",
  },
  {
    icon: "img",
    title: "AI Studio Featured Images",
    desc: "Creates crisp hero images free of text artifacts, compresses to WebP under 100 KB, and binds directly to your media library.",
    bg: "#eef4ff",
    color: "#2563eb",
  },
  {
    icon: "clock",
    title: "Autonomous Drip Scheduler",
    desc: "Set your daily quota and publish times. The cron engine picks queued keywords and publishes seamlessly around the clock.",
    bg: "#fef3c7",
    color: "#b45309",
  },
  {
    icon: "sliders",
    title: "Dynamic Prompt Studio",
    desc: "Pick Professional, Conversational, Educational, or Bold tone presets. Inject custom brand guidelines or edit raw prompts anytime.",
    bg: "#ffe8ec",
    color: "#be123c",
  },
  {
    icon: "bolt",
    title: "Agency & Multi-Tenant Ready",
    desc: "Full tenant isolation with per-client WordPress credentials, independent quotas, PayU & USDT billing, and role-based access.",
    bg: "#eef4ff",
    color: "#1d4ed8",
  },
];

const PRICING_PLANS = [
  {
    name: "Free Trial",
    sub: "Test risk-free",
    price: "$0",
    unit: "",
    sites: "1 WordPress Site",
    siteTone: "",
    icon: "globe" as RedesignIconName,
    features: [
      "3 Articles Free Trial",
      "1 Connected WordPress Project",
      "RankMath 85+ Guaranteed",
      "Prompt Studio Access",
      "Connects in 30s (No Plugin)",
    ],
    cta: "Get Started Free",
    btnClass: "",
    hot: false,
  },
  {
    name: "Starter",
    sub: "For bloggers & niche sites",
    price: "₹999",
    unit: "/mo ($10 USDT)",
    sites: "1 WordPress Site",
    siteTone: "",
    icon: "globe" as RedesignIconName,
    features: [
      "30 Articles / month",
      "1 WordPress Project",
      "Full RankMath Optimization",
      "AI Research & Citations",
      "Images (< 100 KB WebP)",
      "Daily Drip Autopilot",
    ],
    cta: "Choose Starter",
    btnClass: "dk",
    hot: false,
  },
  {
    name: "Pro Publisher",
    sub: "For scaling content sites",
    price: "₹2,499",
    unit: "/mo ($25 USDT)",
    sites: "Up to 5 Sites",
    siteTone: "g",
    icon: "globe" as RedesignIconName,
    features: [
      "100 Articles / month",
      "Up to 5 WordPress Projects",
      "Independent Queues & Prompts",
      "1-Click Project Switcher",
      "Multi-Model (Gemini + OpenAI)",
      "Priority Drip & Support",
    ],
    cta: "Upgrade to Pro",
    btnClass: "p",
    hot: true,
  },
  {
    name: "Agency Scale",
    sub: "For agencies & networks",
    price: "₹6,999",
    unit: "/mo ($70 USDT)",
    sites: "Up to 25 Client Sites",
    siteTone: "v",
    icon: "layers" as RedesignIconName,
    features: [
      "300 Articles / month",
      "Up to 25 Client Websites",
      "Multi-Tenant Isolation",
      "Batch CSV Ingestion",
      "Custom Prompt per Project",
      "Dedicated 1-on-1 Support",
    ],
    cta: "Choose Agency",
    btnClass: "dk",
    hot: false,
  },
];

const STAGE_DUR = 6000;

export function LandingPage() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const stagesBarRef = useRef<HTMLDivElement | null>(null);

  // Ticker state
  const [tickerIdx, setTickerIdx] = useState(0);
  const [tickerPhase, setTickerPhase] = useState<"in" | "out" | "enter">("in");

  // 6-Stage Engine state
  const [curStage, setCurStage] = useState(0);
  const [stageRunKey, setStageRunKey] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  // ROI Calculator state
  const [articlesPerMonth, setArticlesPerMonth] = useState(60);
  const [displayVals, setDisplayVals] = useState({
    v1: 3000,
    v2: 25,
    v3: 2975,
    hrs: 210,
  });
  const prevValsRef = useRef(displayVals);

  // Ticker rotation
  useEffect(() => {
    const id = setInterval(() => {
      setTickerPhase("out");
      setTimeout(() => {
        setTickerIdx((prev) => (prev + 1) % TICKER_MESSAGES.length);
        setTickerPhase("enter");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setTickerPhase("in");
          });
        });
      }, 380);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  // Auto-advance 6-stage pipeline
  const selectStage = useCallback((idx: number) => {
    const next = ((idx % STAGES.length) + STAGES.length) % STAGES.length;
    setCurStage(next);
    setStageRunKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    const t = setTimeout(() => {
      selectStage(curStage + 1);
    }, STAGE_DUR);
    return () => clearTimeout(t);
  }, [autoPlay, curStage, stageRunKey, selectStage]);

  // Keep active stage centered in horizontal scroll on mobile
  useEffect(() => {
    const bar = stagesBarRef.current;
    if (!bar || bar.scrollWidth <= bar.clientWidth) return;
    const activeBtn = bar.querySelector<HTMLButtonElement>(`[data-k="${curStage}"]`);
    if (!activeBtn) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targetLeft = activeBtn.offsetLeft - bar.clientWidth / 2 + activeBtn.offsetWidth / 2;
    bar.scrollTo({ left: Math.max(0, targetLeft), behavior: reduced ? "auto" : "smooth" });
  }, [curStage]);

  // Hero subtle pointer spotlight
  useEffect(() => {
    const el = heroRef.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let rafId = 0;
    const onMove = (e: PointerEvent) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        el.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
        rafId = 0;
      });
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // ROI tween animation
  useEffect(() => {
    const cost = articlesPerMonth <= 30 ? 10 : articlesPerMonth <= 100 ? 25 : 70;
    const target = {
      v1: articlesPerMonth * 50,
      v2: cost,
      v3: articlesPerMonth * 50 - cost,
      hrs: Math.round(articlesPerMonth * 3.5),
    };
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      prevValsRef.current = target;
      setDisplayVals(target);
      return;
    }

    const from = prevValsRef.current;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 450);
      const ease = 1 - Math.pow(1 - k, 3);
      const next = {
        v1: Math.round(from.v1 + (target.v1 - from.v1) * ease),
        v2: Math.round(from.v2 + (target.v2 - from.v2) * ease),
        v3: Math.round(from.v3 + (target.v3 - from.v3) * ease),
        hrs: Math.round(from.hrs + (target.hrs - from.hrs) * ease),
      };
      setDisplayVals(next);
      if (k < 1) {
        raf = requestAnimationFrame(step);
      } else {
        prevValsRef.current = target;
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [articlesPerMonth]);

  // Scroll reveal IntersectionObserver
  useEffect(() => {
    const container = rootRef.current;
    if (!container) return;
    const nodes = Array.from(container.querySelectorAll<HTMLElement>(".rv"));

    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    nodes.forEach((n, i) => {
      n.style.transitionDelay =
        n.classList.contains("fc") || n.classList.contains("pl") ? `${(i % 4) * 0.06}s` : "0s";
      io.observe(n);
    });

    return () => io.disconnect();
  }, []);

  const stage = STAGES[curStage];
  const sliderPct = `${((articlesPerMonth - 10) / 290) * 100}%`;

  const tickerStyle: React.CSSProperties =
    tickerPhase === "out"
      ? { opacity: 0, filter: "blur(6px)", transform: "translateY(-5px)" }
      : tickerPhase === "enter"
      ? { opacity: 0, filter: "blur(6px)", transform: "translateY(5px)", transition: "none" }
      : { opacity: 1, filter: "blur(0)", transform: "none" };

  return (
    <div className="wp-public-site" ref={rootRef}>
      <PublicNavbar />

      <main id="top">
        {/* ── HERO SECTION ─────────────────────────────────────────────────── */}
        <section className="hero" id="heroSec" ref={heroRef}>
          <div className="wrap">
            <span className="pill hero-flow" style={{ "--bd": ".02s" } as React.CSSProperties}>
              <span className="ic-o">
                <RedesignIcon name="spark" />
              </span>
              <span>
                Autonomous Content Ops · <strong>RankMath 85+ Guaranteed</strong> · Drip Scheduling
              </span>
            </span>

            <h1>
              <span className="bf-word" style={{ "--bd": ".07s" } as React.CSSProperties}>
                Publish
              </span>{" "}
              <span className="bf-word" style={{ "--bd": ".12s" } as React.CSSProperties}>
                100+
              </span>{" "}
              <span className="bf-word" style={{ "--bd": ".17s" } as React.CSSProperties}>
                Rank-Ready
              </span>{" "}
              <span className="bf-word" style={{ "--bd": ".22s" } as React.CSSProperties}>
                SEO
              </span>{" "}
              <span className="bf-word" style={{ "--bd": ".27s" } as React.CSSProperties}>
                Articles
              </span>{" "}
              <span className="bf-word" style={{ "--bd": ".32s" } as React.CSSProperties}>
                on
              </span>{" "}
              <span className="hl bf-word" style={{ "--bd": ".38s" } as React.CSSProperties}>
                Full Autopilot
              </span>
            </h1>

            <p className="lead hero-flow" style={{ "--bd": ".44s" } as React.CSSProperties}>
              Turn raw keywords into fact-checked, long-form WordPress articles with AI-crafted featured images,
              automated RankMath meta tags, and smart drip scheduling.
            </p>

            <div className="cta hero-flow" style={{ "--bd": ".50s" } as React.CSSProperties}>
              <Link className="btn p" href="/login?mode=signup">
                <span>Start Free Trial (3 Posts Free)</span>
                <RedesignIcon name="arrow" />
              </Link>
              <a className="btn" href="#engine">
                <RedesignIcon name="layers" />
                <span>Explore 6-Stage Engine</span>
              </a>
            </div>

            <div className="micro-note hero-flow" style={{ "--bd": ".56s" } as React.CSSProperties}>
              <span>
                <RedesignIcon name="check" />3 Articles Free Trial
              </span>
              <span>
                <RedesignIcon name="check" />No Credit Card Required
              </span>
              <span>
                <RedesignIcon name="check" />Connects in 30s (No Plugin)
              </span>
              <span>
                <RedesignIcon name="check" />RankMath 85+ Guaranteed
              </span>
            </div>

            <div
              className="tick-strip hero-flow"
              style={{ "--bd": ".62s" } as React.CSSProperties}
              aria-live="polite"
            >
              <div className="tick-live">
                <span className="dot" />
                <span className="tick-lbl">LIVE ENGINE</span>
                <span className="tick-msg" style={tickerStyle}>
                  {TICKER_MESSAGES[tickerIdx]}
                </span>
              </div>
              <div className="tick-tags">
                <span className="tick-tag">Multi-Agent</span>
                <span className="tick-tag">Anti-Fluff Verified</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── 6-STAGE INTERACTIVE AI WORKFLOW ENGINE ───────────────────────── */}
        <section id="engine" className="engine-sec">
          <div className={`wrap ${!autoPlay ? "paused" : ""}`} id="eng">
            <div className="stages-bar-wrap rv">
              <div
                className="stages"
                ref={stagesBarRef}
                role="tablist"
                aria-label="6 Autonomous Publishing Stages"
              >
                {STAGES.map((s, i) => (
                  <React.Fragment key={s.a}>
                    <button
                      type="button"
                      className={`sc ${i === curStage ? "on" : ""} ${i < curStage ? "done" : ""}`}
                      role="tab"
                      data-k={i}
                      aria-selected={i === curStage}
                      aria-label={`Stage ${i + 1}: ${s.r}`}
                      style={{ "--d": `${STAGE_DUR}ms` } as React.CSSProperties}
                      onClick={() => selectStage(i)}
                    >
                      <span
                        className="fill"
                        key={i === curStage ? `fill-${stageRunKey}` : `idle-${i}`}
                      />
                      <div className="sc-top">
                        <span className="num">NODE 0{i + 1}</span>
                        <span className="sc-state" aria-hidden="true">
                          <RedesignIcon name="check" />
                        </span>
                      </div>
                      <div className="sc-main">
                        <span className="ic-s">
                          <RedesignIcon name={s.i} />
                        </span>
                        <span className="sc-txt">
                          <strong>{s.r}</strong>
                          <small>
                            {s.a} · {s.tm}
                          </small>
                        </span>
                      </div>
                    </button>
                    {i < STAGES.length - 1 && (
                      <span
                        className={`wf-edge ${i < curStage - 1 ? "done" : ""} ${
                          i === curStage - 1 ? "flow" : ""
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="app-frame rv">
              <div className="app-top">
                <div className="app-title">
                  <span className="dot" />
                  <span>Autonomous AI Pipeline</span>
                  <span className="wf-pipe-pill">
                    Keyword → <b>Live WP Post</b> · 44.0s
                  </span>
                </div>
                <div className="ctl">
                  <button
                    type="button"
                    className="ib"
                    aria-label="Previous stage"
                    onClick={() => selectStage(curStage - 1)}
                  >
                    <RedesignIcon name="chevL" />
                  </button>
                  <button
                    type="button"
                    className="ib"
                    aria-label={autoPlay ? "Pause autoplay" : "Play autoplay"}
                    onClick={() => setAutoPlay((p) => !p)}
                  >
                    <RedesignIcon name={autoPlay ? "pause" : "play"} />
                  </button>
                  <button
                    type="button"
                    className="ib"
                    aria-label="Next stage"
                    onClick={() => selectStage(curStage + 1)}
                  >
                    <RedesignIcon name="chevR" />
                  </button>
                  <button
                    type="button"
                    className="ib"
                    aria-label="Restart"
                    onClick={() => {
                      setAutoPlay(true);
                      selectStage(0);
                    }}
                  >
                    <RedesignIcon name="refresh" />
                  </button>
                  <span className="stg">
                    <span className="dot" style={{ width: 7, height: 7 }} />
                    Node {curStage + 1}/6
                  </span>
                </div>
              </div>

              <div className="detail">
                {/* Left Details Panel */}
                <div className="dc">
                  <div
                    key={`dc-${curStage}`}
                    className="swap"
                    style={{ display: "flex", flexDirection: "column", flex: 1 }}
                  >
                    <div className="row1">
                      <span className="tag">
                        Node 0{curStage + 1} · {stage.cat}
                      </span>
                      <span className="mono">
                        <RedesignIcon name="clock" />
                        {stage.tm} avg
                      </span>
                    </div>
                    <h3>{stage.t}</h3>
                    <p>{stage.d}</p>
                    <div className="agent">
                      <div className="agent-id">
                        <span className="av">
                          <RedesignIcon name={stage.i} />
                        </span>
                        <div>
                          <small>AGENT IN CHARGE</small>
                          <strong>Agent {stage.a}</strong>
                          <span>{stage.r}</span>
                        </div>
                      </div>
                      <span className="io-handoff">
                        <span>{stage.inOut[0]}</span> → <em>{stage.inOut[1]}</em>
                      </span>
                    </div>
                    <div className="ops">
                      {stage.ops.map((o, k) => (
                        <div className="op" key={o} style={{ "--i": k } as React.CSSProperties}>
                          <span className="op-l">
                            <RedesignIcon name="check" />
                            <span>{o}</span>
                          </span>
                          <span className="op-ok">DONE</span>
                        </div>
                      ))}
                    </div>
                    <div className="nv">
                      <button type="button" onClick={() => selectStage(curStage - 1)}>
                        <RedesignIcon name="chevL" />
                        Prev
                      </button>
                      <span className="dots">
                        {STAGES.map((_, k) => (
                          <i key={k} className={k === curStage ? "on" : ""} />
                        ))}
                      </span>
                      <button type="button" onClick={() => selectStage(curStage + 1)}>
                        Next
                        <RedesignIcon name="chevR" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Dark Telemetry Console */}
                <div className="term">
                  <div
                    key={`term-${curStage}`}
                    className="swap"
                    style={{ display: "flex", flexDirection: "column", flex: 1 }}
                  >
                    <div className="th">
                      <i style={{ background: "#f87171" }} />
                      <i style={{ background: "#fbbf24" }} />
                      <i style={{ background: "#34d399" }} />
                      <span style={{ marginLeft: 4 }}>{stage.u}</span>
                      <span className="ok">VERIFIED</span>
                    </div>
                    <div className="wf-trace">
                      {stage.trace.map((tr, k) => (
                        <div className="wf-tr" key={tr} style={{ "--i": k } as React.CSSProperties}>
                          <i />
                          <span>{tr}</span>
                        </div>
                      ))}
                    </div>
                    <div className="pay">
                      <div className="ph">
                        <span>{stage.h}</span>
                        <span className="bd">
                          {stage.bdLabel} <b>{stage.bdVal}</b>
                        </span>
                      </div>
                      <div className="code">
                        <div className="u">{stage.url}</div>
                        <h4>{stage.tt}</h4>
                        <p className="cur">{stage.tx}</p>
                      </div>
                      <div className="mm">
                        {stage.m.map(([label, val]) => (
                          <div key={label}>
                            <small>{label}</small>
                            <b>{val}</b>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="tf">
                      <span>
                        <RedesignIcon name="check" />
                        {stage.f}
                      </span>
                      <Link className="btn p sm" href="/login?mode=signup">
                        <span>Run Free</span>
                        <RedesignIcon name="arrow" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── INTERACTIVE ROI CALCULATOR ───────────────────────────────────── */}
        <section id="how">
          <div className="wrap">
            <div className="hd rv">
              <span className="ey">
                <RedesignIcon name="trend" />
                <span>Interactive ROI Calculator</span>
              </span>
              <h2>See How Much Time &amp; Money Autopilot Saves</h2>
              <p>
                Freelance writers charge $40–$100 per 2,000-word article. Compare against automated AI publishing.
              </p>
            </div>
            <div className="roi rv">
              <div className="rt">
                <div>
                  <h4>Articles published per month</h4>
                  <p>Pick a preset tier or drag the slider to calculate instant savings.</p>
                </div>
                <div className="big">{articlesPerMonth} articles / month</div>
              </div>

              <div className="chips">
                {ROI_PRESETS.map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={`cp ${articlesPerMonth === val ? "on" : ""}`}
                    onClick={() => setArticlesPerMonth(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <input
                type="range"
                min={10}
                max={300}
                step={5}
                value={articlesPerMonth}
                onChange={(e) => setArticlesPerMonth(Number(e.target.value))}
                style={{ "--p": sliderPct } as React.CSSProperties}
                aria-label="Articles per month"
              />
              <div className="sl">
                <span>10/mo · Casual Blog</span>
                <span>100/mo · Pro Publisher</span>
                <span>300/mo · Authority Network</span>
              </div>

              <div className="res">
                <div className="rc r1">
                  <h5>Traditional Freelance Writers</h5>
                  <div className="v">
                    ${displayVals.v1.toLocaleString("en-US")}
                    <small>/mo</small>
                  </div>
                  <p>Based on standard $50/article rate</p>
                </div>
                <div className="rc r2">
                  <h5>WPAutoPoster Cost</h5>
                  <div className="v">
                    ${displayVals.v2.toLocaleString("en-US")}
                    <small>/mo</small>
                  </div>
                  <p>Includes RankMath 85+ &amp; AI images</p>
                </div>
                <div className="rc r3">
                  <h5>Your Net Monthly Savings</h5>
                  <div className="v">
                    ${displayVals.v3.toLocaleString("en-US")}
                    <small>/mo</small>
                  </div>
                  <p>
                    <RedesignIcon name="clock" />
                    <span>Saves ~{displayVals.hrs.toLocaleString("en-US")} hrs/mo</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── ENTERPRISE FEATURES GRID ─────────────────────────────────────── */}
        <section id="features" className="sec-grid">
          <div className="wrap">
            <div className="hd rv">
              <span className="ey">
                <RedesignIcon name="bolt" />
                <span>Built for Scale &amp; Performance</span>
              </span>
              <h2>Enterprise SEO Capabilities Out of the Box</h2>
              <p>
                Automate your WordPress editorial calendar without sacrificing quality, rankings, or brand voice.
              </p>
            </div>
            <div className="fg">
              {FEATURES.map((f) => (
                <article className="fc rv" key={f.title}>
                  <div className="ic" style={{ background: f.bg, color: f.color }}>
                    <RedesignIcon name={f.icon} />
                  </div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── COMPARISON TABLE ─────────────────────────────────────────────── */}
        <section id="compare">
          <div className="wrap">
            <div className="hd rv">
              <span className="ey">
                <RedesignIcon name="check" />
                <span>Why Creators Choose Autopilot</span>
              </span>
              <h2>WPAutoPoster vs. Traditional Alternatives</h2>
            </div>
            <div className="tb rv">
              <table className="wp-cmp">
                <thead>
                  <tr>
                    <th>Feature / Capability</th>
                    <th>WPAutoPoster</th>
                    <th>Manual Freelance Writers</th>
                    <th>Generic ChatGPT Copy-Paste</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Cost Per 2,000-Word Article</td>
                    <td>~$0.30 – $0.90 / post</td>
                    <td>$40 – $100 / post</td>
                    <td>Free, but hours of manual work</td>
                  </tr>
                  <tr>
                    <td>WordPress Upload &amp; Publishing</td>
                    <td>
                      <span className="flex">
                        <RedesignIcon name="check" />
                        Fully Automated 1-Click
                      </span>
                    </td>
                    <td>Manual copy-paste by you</td>
                    <td>Manual copy-paste by you</td>
                  </tr>
                  <tr>
                    <td>RankMath SEO 85+ Optimization</td>
                    <td>
                      <span className="flex">
                        <RedesignIcon name="check" />
                        Native (Keyword &amp; meta)
                      </span>
                    </td>
                    <td>Inconsistent / depends on writer</td>
                    <td>
                      <span className="bad flex">
                        <RedesignIcon name="x" />
                        None (Manual setup)
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td>AI Featured Image Generation</td>
                    <td>
                      <span className="flex">
                        <RedesignIcon name="check" />
                        Included &amp; Auto-Attached
                      </span>
                    </td>
                    <td>Extra charge for stock photos</td>
                    <td>
                      <span className="bad flex">
                        <RedesignIcon name="x" />
                        None
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td>Fact-Checking &amp; Grounding</td>
                    <td>
                      <span className="flex">
                        <RedesignIcon name="check" />
                        Stage 2 Research Agent
                      </span>
                    </td>
                    <td>Variable accuracy</td>
                    <td>
                      <span className="warn">Frequent hallucinations</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ── PRICING SECTION ──────────────────────────────────────────────── */}
        <section id="pricing" className="sec-grid">
          <div className="wrap">
            <div className="hd rv">
              <span className="ey">
                <RedesignIcon name="layers" />
                <span>Simple, Transparent Pricing</span>
              </span>
              <h2>Start Free, Scale as Your Traffic Grows</h2>
              <p>
                Every plan includes full RankMath 85+ optimization, AI featured images, drip scheduling, and Prompt Studio.
              </p>
            </div>
            <div className="pg">
              {PRICING_PLANS.map((plan) => (
                <article className={`pl rv ${plan.hot ? "hot" : ""}`} key={plan.name}>
                  {plan.hot && <span className="mp">MOST POPULAR</span>}
                  <h3>{plan.name}</h3>
                  <p>{plan.sub}</p>
                  <div className="pr">
                    {plan.price}
                    {plan.unit && <small>{plan.unit}</small>}
                  </div>
                  <div className={`pj ${plan.siteTone}`}>
                    <RedesignIcon name={plan.icon} />
                    <span>{plan.sites}</span>
                  </div>
                  <ul>
                    {plan.features.map((feat) => (
                      <li key={feat}>
                        <RedesignIcon name="check" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    className={`btn ${plan.btnClass}`}
                    href={`/login?mode=signup&plan=${encodeURIComponent(plan.name)}`}
                  >
                    {plan.cta}
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── FINAL CTA SECTION ────────────────────────────────────────────── */}
        <section id="contact" style={{ paddingTop: 20 }}>
          <div className="wrap">
            <div className="fin rv">
              <span className="pill">
                <RedesignIcon name="spark" />
                <span>Start Dominating Search Rankings</span>
              </span>
              <h2>Publish 100+ Rank-Ready Articles Directly to WordPress</h2>
              <p>
                Connect your WordPress site in 30 seconds via REST API. Let WPAutoPoster research, draft, compress
                visuals under 100 KB, and publish with RankMath 85+ guaranteed.
              </p>
              <div className="cta">
                <Link className="btn p" href="/login?mode=signup">
                  <span>Start Free Trial (3 Posts Free)</span>
                  <RedesignIcon name="arrow" />
                </Link>
                <a className="btn" href="#pricing">
                  View All Plans
                </a>
              </div>
              <div className="micro-note">
                <span>
                  <RedesignIcon name="check" />3 Free Trial Articles
                </span>
                <span>
                  <RedesignIcon name="check" />No Plugin Required
                </span>
                <span>
                  <RedesignIcon name="check" />RankMath 85+ Score
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter onJumpStage={(idx) => selectStage(idx)} />
    </div>
  );
}
