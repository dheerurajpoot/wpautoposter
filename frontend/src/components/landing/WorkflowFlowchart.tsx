"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search,
  Layers,
  PenTool,
  Image as ImageIcon,
  Shield,
  Zap,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Bot,
  Cpu,
  FileText,
  Check,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Clock,
  Eye,
  SlidersHorizontal,
  Workflow,
  Network,
  Share2,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function WorkflowFlowchart() {
  const [activeStage, setActiveStage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [viewMode, setViewMode] = useState<"interactive" | "flowchart">("interactive");
  const [stageProgress, setStageProgress] = useState(0);

  // Auto-tour progression timer (Fixed: avoids double-invocation and race conditions)
  useEffect(() => {
    if (!isPlaying) {
      setStageProgress(0);
      return;
    }

    setStageProgress(0);
    const stepDuration = 6000; // 6s per stage for comfortable reading
    const tickInterval = 50; // update progress every 50ms
    const startTime = Date.now();

    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(100, (elapsed / stepDuration) * 100);
      setStageProgress(progress);

      if (elapsed >= stepDuration) {
        clearInterval(timer);
        setActiveStage((prev) => (prev + 1) % 6);
      }
    }, tickInterval);

    return () => clearInterval(timer);
  }, [isPlaying, activeStage]);

  const stages = [
    {
      id: "stage-1",
      number: "01",
      badge: "STAGE 1 · INGESTION",
      title: "Keyword & Intent Intelligence",
      shortTitle: "Keyword Intel",
      icon: Search,
      color: "from-blue-600 to-cyan-500",
      accentBg: "bg-blue-50 text-blue-700 border-blue-200",
      glowColor: "rgba(37, 99, 235, 0.25)",
      agent: {
        name: "Agent Orion",
        role: "Search Intent & Cannibalization Guardian",
        avatar: "🔍",
        status: "Active & Guarding",
      },
      tagline: "Parses search intent, maps topic clusters, and protects your domain against duplicate content penalties.",
      description:
        "Upload keywords individually or in bulk CSV batches. The engine evaluates search intent (TOFU informational vs. BOFU commercial), assigns canonical category clusters, and inspects your live WordPress sitemap to prevent keyword cannibalization.",
      executionTime: "1.4s",
      qualityScore: "100%",
      operations: [
        "Search Intent Classifier (Informational, Commercial, Navigational)",
        "Automated Category Cluster & Taxonomy Mapping",
        "Live WordPress Sitemap Scan for Anti-Cannibalization",
      ],
      mockData: {
        keyword: "Best CRM Software for Small Business 2026",
        cluster: "B2B SaaS / Growth Ops",
        intent: "Commercial Investigation (BOFU)",
        cannibalizationRisk: "0.0% (Clean & Unique across 44 published posts)",
        suggestedCategories: ["Software", "Business Tools"],
        searchVolume: "14,800/mo · Difficulty: Medium",
      },
    },
    {
      id: "stage-2",
      number: "02",
      badge: "STAGE 2 · DEEP GROUNDING",
      title: "Neural Fact Research & Citations",
      shortTitle: "Fact Research",
      icon: Layers,
      color: "from-sky-600 to-teal-500",
      accentBg: "bg-sky-50 text-sky-700 border-sky-200",
      glowColor: "rgba(14, 165, 233, 0.25)",
      agent: {
        name: "Agent Veritas",
        role: "Neural Fact Checker & Research Specialist",
        avatar: "⚡",
        status: "Deep Grounding",
      },
      tagline: "Scrapes verified industry benchmarks, dates, and statistics so every paragraph is authoritative.",
      description:
        "Deep research agent queries multiple verified web sources, pulls real pricing numbers, G2/Capterra benchmarks, and technical specs. It builds a fact bank with source links, ensuring zero hallucinations and authentic editorial depth.",
      executionTime: "12.8s",
      qualityScore: "99.8%",
      operations: [
        "Live Google Search & Authoritative Sources Crawl",
        "Deterministic Data Extraction (Pricing, Specs, Stats)",
        "Strict Zero-Hallucination Guardrail Check",
      ],
      mockData: {
        factsExtracted: [
          "HubSpot CRM Free Tier includes up to 1,000,000 contacts",
          "Salesforce Starter Suite starts at $25/user/month for small teams",
          "Average small business ROI on CRM software: $8.71 per $1.00 spent",
        ],
        citations: ["Nucleus Research 2025 Study", "G2 Grid Leaderboard Q1 2026"],
        confidenceScore: "99.8% Verified Fact Grounding",
        hallucinationRisk: "0.0% (Zero unverified claims detected)",
      },
    },
    {
      id: "stage-3",
      number: "03",
      badge: "STAGE 3 · AUTHORING",
      title: "Long-Form Content & Anti-Fluff Pass",
      shortTitle: "Content Engine",
      icon: PenTool,
      color: "from-emerald-600 to-teal-500",
      accentBg: "bg-emerald-50 text-emerald-800 border-emerald-200",
      glowColor: "rgba(5, 150, 105, 0.25)",
      agent: {
        name: "Agent Minerva",
        role: "Senior AI Author & Editorial Director",
        avatar: "✍️",
        status: "Drafting & Polishing",
      },
      tagline: "Drafts comprehensive 2,000+ word articles with dense H2/H3s, jump TOC, and anti-cliché editor.",
      description:
        "Generates publication-ready articles structured for human readability and search rankings. Formats jumpable Table of Contents (TOC), comparison tables, and FAQ schema blocks. Stage 3.5 runs a senior editor filter stripping 50+ robotic AI clichés.",
      executionTime: "18.2s",
      qualityScore: "96.4%",
      operations: [
        "2,000+ Word Semantic Drafting with Dense H2/H3 Hierarchy",
        "Automatic Jump Table of Contents (TOC) & FAQ Block",
        "Senior Editor Filter: Strips 'delve', 'tapestry', 'pivotal', 'moreover'",
      ],
      mockData: {
        wordCount: "2,480 words (Comprehensive Pillar)",
        sections: 9,
        headings: ["1. Why Modern Small Businesses Need a CRM", "2. Core Evaluation Criteria (Pricing vs. Value)", "3. Top 5 CRM Solutions Compared", "4. Implementation Checklist & FAQs"],
        fluffFiltered: ["'Delve into' (3 instances removed)", "'Tapestry of tools' (1 replaced)", "'Pivotal milestone' (rewritten)"],
        readingGrade: "Grade 8.4 (Clear, Engaging, Editorial)",
      },
    },
    {
      id: "stage-4",
      number: "04",
      badge: "STAGE 4 · ART STUDIO",
      title: "AI Studio Visuals & WebP Compression",
      shortTitle: "AI Art Studio",
      icon: ImageIcon,
      color: "from-pink-600 to-rose-500",
      accentBg: "bg-pink-50 text-pink-700 border-pink-200",
      glowColor: "rgba(236, 72, 153, 0.25)",
      agent: {
        name: "Agent DaVinci",
        role: "AI Creative Director & Visual Stylist",
        avatar: "🎨",
        status: "Rendering Studio Visuals",
      },
      tagline: "Generates custom 16:9 landscape featured images, compressed under 100 KB for blazing Core Web Vitals.",
      description:
        "Creates custom studio-grade 16:9 landscape visual assets matching your website's editorial tone. Automatically compresses images using next-gen WebP/JPEG under 100 KB to preserve 100/100 Google PageSpeed scores, complete with descriptive alt text.",
      executionTime: "14.6s",
      qualityScore: "100%",
      operations: [
        "Dual Image Generation: Landscape Featured Image + Hero Visual",
        "Text-Free & Watermark-Free Visual Cleanliness Guarantee",
        "Iterative Sharp Compression strictly under 100 KB (WebP/JPEG)",
      ],
      mockData: {
        dimensions: "1200 x 675 px (16:9 Landscape)",
        originalSize: "2.8 MB (Raw PNG)",
        compressedSize: "84.2 KB (Next-Gen WebP)",
        compressionSavings: "97% bandwidth reduction",
        altText: "Modern executive dashboard showing small business CRM revenue analytics and team pipeline",
        textFreeConfirmed: "100% verified — zero distorted letters or garbled typography",
      },
    },
    {
      id: "stage-5",
      number: "05",
      badge: "STAGE 5 · QA GATES",
      title: "8-Point Autonomous QA Gate System",
      shortTitle: "8 QA Gates",
      icon: Shield,
      color: "from-amber-500 to-orange-500",
      accentBg: "bg-amber-50 text-amber-700 border-amber-200",
      glowColor: "rgba(245, 158, 11, 0.25)",
      agent: {
        name: "Agent Aegis",
        role: "Quality Assurance & Compliance Auditor",
        avatar: "🛡️",
        status: "Inspecting 8 Gates",
      },
      tagline: "Runs 8 fail-closed automated inspection gates before anything is allowed to touch your WordPress site.",
      description:
        "Every article must pass 8 strict gates (G1 Keyword Dedup, G2 Similarity threshold, G3 Local Doorway check, G4 Fact Class, G5 Template Outline, G6 Tone & Reading ease, G7 Image integrity, G8 SEO Meta completeness) before publishing is authorized.",
      executionTime: "0.8s",
      qualityScore: "100% Pass",
      operations: [
        "8 Fail-Closed Gate Verifications (G1 through G8)",
        "Strict Semantic Similarity Cap (< 75% vector overlap with existing posts)",
        "Tag Whitelist & Orphan Category Protection",
      ],
      mockData: {
        gates: [
          { name: "G1: Keyword Dedup", status: "PASS", detail: "Zero duplicate keyword match in queue or published archive" },
          { name: "G2: Similarity Band", status: "PASS", detail: "Similarity score 14.2% (Well below 75% limit)" },
          { name: "G3: Local Doorway", status: "PASS", detail: "No programmatic doorway city-swapping detected" },
          { name: "G4: Fact Grounding", status: "PASS", detail: "All numbers and claims backed by verified sources" },
          { name: "G5: Template Structure", status: "PASS", detail: "Proper H2/H3 nesting, TOC, and FAQ schema present" },
          { name: "G6: Anti-Fluff Tone", status: "PASS", detail: "Cliché scan clean; human reading ease score 68.4" },
          { name: "G7: Image Gate", status: "PASS", detail: "16:9 ratio, WebP format, 84.2 KB < 100 KB limit" },
          { name: "G8: SEO Meta Tags", status: "PASS", detail: "Focus keyword, slug, and 145-char meta description validated" },
        ],
        finalDecision: "PUBLISH AUTHORIZED",
      },
    },
    {
      id: "stage-6",
      number: "06",
      badge: "STAGE 6 · PUBLISHING",
      title: "WordPress REST API & RankMath 85+",
      shortTitle: "WP Publishing",
      icon: Zap,
      color: "from-emerald-600 to-teal-500",
      accentBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
      glowColor: "rgba(16, 185, 129, 0.25)",
      agent: {
        name: "Agent Hermes",
        role: "WordPress REST API & SEO Dispatcher",
        avatar: "🚀",
        status: "Published Live",
      },
      tagline: "Uploads clean HTML directly into WordPress, attaches media, and writes verified RankMath 85+ score.",
      description:
        "Connects securely using the official WordPress REST API (Application Password). Attaches the featured image, assigns categories and tags, injects FAQ Schema JSON-LD, and writes RankMath focus keywords and meta description into WordPress post metadata.",
      executionTime: "3.1s",
      qualityScore: "RankMath 91/100",
      operations: [
        "Secure WordPress REST API Connection (No 3rd-party plugin required)",
        "Native RankMath SEO Focus Keyword & Meta Description Writing",
        "Automated Drip Schedule or Instant Live Publishing",
      ],
      mockData: {
        wpPostId: 1042,
        slug: "best-crm-software-small-business-2026",
        rankMathScore: "91 / 100 (Green Badge)",
        focusKeyword: "best crm software small business",
        metaDescription: "Discover the 5 best CRM software for small businesses in 2026. Compare pricing, free tiers, automation, and real ROI benchmarks to pick the right tool.",
        publishedUrl: "https://yourblog.com/best-crm-software-small-business-2026/",
        status: "Published Live (Clean HTTP 201)",
      },
    },
  ];

  const current = stages[activeStage];

  const handleStageClick = (idx: number) => {
    setActiveStage(idx);
    setStageProgress(0);
    setIsPlaying(false); // Pause auto-tour on manual interaction so user can inspect
  };

  const handleNextStage = () => {
    setActiveStage((prev) => (prev + 1) % 6);
    setStageProgress(0);
  };

  const handlePrevStage = () => {
    setActiveStage((prev) => (prev - 1 + 6) % 6);
    setStageProgress(0);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const restartTour = () => {
    setActiveStage(0);
    setStageProgress(0);
    setIsPlaying(true);
  };

  return (
    <section id="workflow" className="pt-0 pb-16 md:pb-24 bg-white border-b border-slate-200 relative overflow-hidden">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-r from-emerald-100/50 via-teal-100/40 to-slate-100/60 blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative space-y-6">
        {/* ── UNIFIED ENGINE CONTROLLER & LIVE STATUS BAR (Synced with Hero) ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/90 border border-slate-200/90 rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3 shadow-xs">
          {/* Left: Clean status indicator */}
          <div className="flex items-center gap-2.5">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-xs font-bold text-slate-900 tracking-wide whitespace-nowrap">
              Autonomous Publishing Engine
            </span>
            <span className="hidden md:inline-block text-[11px] font-medium text-slate-400 whitespace-nowrap">
              · 6 Fail-Closed Stages
            </span>
          </div>

          {/* Right: Controls & Mode Switcher */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* View Mode Toggle */}
            <div className="inline-flex p-0.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 shadow-2xs">
              <button
                onClick={() => setViewMode("interactive")}
                className={`flex items-center gap-1 px-3 py-1 rounded-lg transition-all ${
                  viewMode === "interactive" ? "bg-emerald-50 text-emerald-800 font-bold shadow-xs border border-emerald-200/80" : "hover:text-slate-900"
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700" />
                <span>Inspector</span>
              </button>
              <button
                onClick={() => setViewMode("flowchart")}
                className={`flex items-center gap-1 px-3 py-1 rounded-lg transition-all ${
                  viewMode === "flowchart" ? "bg-emerald-50 text-emerald-800 font-bold shadow-xs border border-emerald-200/80" : "hover:text-slate-900"
                }`}
              >
                <Network className="w-3.5 h-3.5 text-emerald-700" />
                <span>Architecture</span>
              </button>
            </div>

            {/* Stepper Controls */}
            <div className="flex items-center gap-1 bg-white border border-slate-200 p-0.5 rounded-xl text-xs shadow-2xs">
              <button
                onClick={handlePrevStage}
                className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-slate-50 rounded-lg transition"
                title="Previous stage"
              >
                <ChevronRight className="w-3.5 h-3.5 rotate-180" />
              </button>
              <button
                onClick={togglePlay}
                className="flex items-center gap-1 px-2 py-1 font-bold text-slate-700 hover:text-emerald-700 transition"
                title={isPlaying ? "Pause auto-tour" : "Start auto-tour"}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5 text-emerald-600" /> : <Play className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />}
                <span className="text-[11px] font-semibold">{isPlaying ? "Auto" : "Paused"}</span>
              </button>
              <button
                onClick={handleNextStage}
                className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-slate-50 rounded-lg transition"
                title="Next stage"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={restartTour}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition"
                title="Restart tour from Stage 1"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>

            {/* Active Stage Indicator */}
            <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200/90 text-xs font-bold text-emerald-800 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
              <span>Stage {activeStage + 1}/6: {current.shortTitle}</span>
            </div>
          </div>
        </div>

        {/* ── INTERACTIVE STEPPER / FLOW NODES BAR ── */}
        <div className="bg-slate-50/90 border border-slate-200/90 rounded-3xl p-4 sm:p-6 shadow-sm">
          <div className="relative">
            {/* Connecting Flow Line (Desktop) */}
            <div className="hidden lg:block absolute top-7 left-12 right-12 h-1 bg-slate-200 rounded-full z-0 overflow-hidden">
              {/* Animated Glowing Light Beam */}
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 transition-all duration-300 rounded-full"
                style={{ width: `${((activeStage + stageProgress / 100) / 5) * 100}%` }}
              />
            </div>

            {/* Stepper Nodes */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 relative z-10">
              {stages.map((st, idx) => {
                const Icon = st.icon;
                const isActive = activeStage === idx;
                const isPassed = activeStage > idx;

                return (
                  <button
                    key={st.id}
                    onClick={() => handleStageClick(idx)}
                    className={`group relative text-left p-3.5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                      isActive
                        ? "bg-white border-emerald-600 shadow-lg ring-2 ring-emerald-500/20 scale-102"
                        : isPassed
                        ? "bg-white/80 border-slate-200 hover:border-slate-300 hover:bg-white"
                        : "bg-white/50 border-slate-200/70 hover:border-slate-300 hover:bg-white/80"
                    }`}
                  >
                    {/* Active Timer Progress Bar inside active button */}
                    {isActive && isPlaying && (
                      <div className="absolute top-0 left-0 right-0 h-1 bg-slate-100 rounded-t-2xl overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-all ease-linear"
                          style={{ width: `${stageProgress}%` }}
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between mb-2.5">
                      {/* Stage Circle with Icon */}
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs transition-all ${
                          isActive
                            ? "bg-gradient-to-br " + st.color + " text-white shadow-md shadow-emerald-500/25 ring-2 ring-white"
                            : isPassed
                            ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-500 group-hover:bg-slate-200/70"
                        }`}
                      >
                        {isPassed ? <Check className="w-4 h-4 stroke-[3]" /> : <Icon className="w-4 h-4" />}
                      </div>

                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "text-slate-400 bg-slate-100/80"
                        }`}
                      >
                        {st.number}
                      </span>
                    </div>

                    <div>
                      <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-0.5">
                        {st.agent.name}
                      </div>
                      <div
                        className={`text-xs font-bold line-clamp-1 transition-colors ${
                          isActive ? "text-slate-950 font-black" : "text-slate-700"
                        }`}
                      >
                        {st.shortTitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── VIEW MODE 1: INTERACTIVE DEEP DIVE INSPECTOR ── */}
        {viewMode === "interactive" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn">
            {/* Left Pane: Stage Blueprint & Agent Card (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border-2 border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xl shadow-slate-200/50 space-y-6">
                {/* Stage Badge & Title */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${current.accentBg}`}>
                      {current.badge}
                    </span>
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{current.executionTime} avg</span>
                    </div>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                    {current.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                    {current.description}
                  </p>
                </div>

                {/* Specialized Agent Profile Card */}
                <div className="bg-gradient-to-br from-slate-50 to-emerald-50/40 border border-emerald-100/80 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span className="flex items-center gap-1.5 uppercase tracking-wider text-[10px] text-emerald-800">
                      <Bot className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Agent in Charge</span>
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      {current.agent.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <div className="w-10 h-10 rounded-xl bg-white border border-emerald-200 shadow-xs flex items-center justify-center text-xl shrink-0">
                      {current.agent.avatar}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900">{current.agent.name}</h4>
                      <p className="text-xs text-slate-500 font-medium">{current.agent.role}</p>
                    </div>
                  </div>
                </div>

                {/* What Happens Behind the Scenes Checklist */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Key Automated Operations:
                  </h4>
                  <div className="space-y-2">
                    {current.operations.map((op, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 text-xs text-slate-700 bg-slate-50/80 border border-slate-200/80 p-2.5 rounded-xl"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="font-medium leading-relaxed">{op}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stage Navigation Footer */}
                <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                  <button
                    onClick={() => handleStageClick((activeStage - 1 + 6) % 6)}
                    className="text-xs font-bold text-slate-500 hover:text-slate-900 transition flex items-center gap-1"
                  >
                    <span>← Previous</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {stages.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => handleStageClick(i)}
                        className={`w-2 h-2 rounded-full transition-all ${
                          activeStage === i ? "w-6 bg-emerald-600" : "bg-slate-200 hover:bg-slate-300"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={() => handleStageClick((activeStage + 1) % 6)}
                    className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition flex items-center gap-1"
                  >
                    <span>Next Stage →</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Pane: Live Interactive Stage Simulation Canvas (7 cols) */}
            <div className="lg:col-span-7 bg-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-2xl space-y-6 relative overflow-hidden">
              {/* Scanline light effect */}
              <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-emerald-500/10 to-transparent pointer-events-none animate-scanline" />

              {/* Terminal Window Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 relative z-10">
                <div className="flex items-center space-x-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="text-xs font-mono text-slate-400 ml-2">
                    telemetry://engine.{current.id}.live_payload
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider font-bold">
                    OUTPUT VERIFIED
                  </span>
                </div>
              </div>

              {/* Dynamic Mockup Viewport depending on active stage */}
              <div className="relative z-10 space-y-4 font-sans">
                {/* ── STAGE 1: KEYWORD INTEL VISUAL SIMULATION ── */}
                {activeStage === 0 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-emerald-400 font-bold">
                          // INGESTED KEYWORD RECORD
                        </span>
                        <span className="text-[11px] font-mono bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 px-2.5 py-0.5 rounded-full">
                          HIGH COMMERCIAL INTENT
                        </span>
                      </div>
                      <div className="text-base sm:text-lg font-bold text-white">
                        &quot;{current.mockData.keyword}&quot;
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1 text-xs">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 font-medium">
                          Cluster: <strong className="text-white">{current.mockData.cluster}</strong>
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 font-medium">
                          Volume: <strong className="text-white">{current.mockData.searchVolume}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                        <div className="text-[11px] font-mono text-slate-400 uppercase">
                          Cannibalization Shield
                        </div>
                        <div className="text-emerald-400 text-sm font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>0.0% Overlap Risk</span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Verified unique against all 44 live WordPress posts.
                        </p>
                      </div>

                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                        <div className="text-[11px] font-mono text-slate-400 uppercase">
                          Assigned Taxonomy
                        </div>
                        <div className="text-emerald-300 text-sm font-bold">
                          Software → Small Business
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Auto-mapped to native WordPress category #12.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STAGE 2: FACT RESEARCH VISUAL SIMULATION ── */}
                {activeStage === 1 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-purple-400 font-bold">
                          // EXTRACTED FACT & CITATION LEDGER
                        </span>
                        <span className="text-[11px] font-mono bg-purple-950/80 border border-purple-700/60 text-purple-300 px-2.5 py-0.5 rounded-full">
                          99.8% GROUNDED TRUTH
                        </span>
                      </div>

                      <div className="space-y-2 pt-1">
                        {current.mockData.factsExtracted?.map((fact, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200"
                          >
                            <span className="text-purple-400 font-mono font-bold shrink-0">#{idx + 1}</span>
                            <span className="leading-relaxed">{fact}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                        <span className="text-[10px] font-mono text-slate-400 block mb-1">
                          PRIMARY CITATIONS:
                        </span>
                        <span className="text-slate-200 font-medium">Nucleus Research, G2 Grid, SEC 10-K</span>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                        <span className="text-[10px] font-mono text-slate-400 block mb-1">
                          HALLUCINATION DETECTOR:
                        </span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5 stroke-[3]" /> 0 False Claims Found
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STAGE 3: CONTENT ENGINE & ANTI-FLUFF VISUAL SIMULATION ── */}
                {activeStage === 2 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-emerald-400 font-bold">
                          // ARTICLE STRUCTURE & OUTLINE
                        </span>
                        <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-700/60 px-2.5 py-0.5 rounded-full">
                          {current.mockData.wordCount}
                        </span>
                      </div>

                      <div className="space-y-1.5 pt-1">
                        {current.mockData.headings?.map((hd, i) => (
                          <div
                            key={i}
                            className="text-xs text-slate-300 font-medium flex items-center gap-2 p-1.5 rounded-lg bg-slate-900/80 border border-slate-800/60"
                          >
                            <span className="w-5 h-5 rounded-md bg-emerald-950/80 text-emerald-300 font-mono text-[10px] flex items-center justify-center shrink-0">
                              H{i === 0 ? "1" : i === 3 ? "2" : "2"}
                            </span>
                            <span className="truncate">{hd}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                      <div className="flex items-center justify-between text-[11px] font-mono text-amber-400 font-bold">
                        <span>STAGE 3.5 SENIOR EDITOR FILTER</span>
                        <span>CLEAN HUMAN TONE</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {current.mockData.fluffFiltered?.map((fluff, i) => (
                          <span
                            key={i}
                            className="bg-amber-950/40 border border-amber-800/60 text-amber-300 px-2.5 py-1 rounded-md text-[11px]"
                          >
                            ✓ {fluff}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STAGE 4: ART STUDIO VISUAL SIMULATION ── */}
                {activeStage === 3 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-teal-400 font-bold">
                          // STUDIO HERO IMAGE RENDER
                        </span>
                        <span className="text-[11px] font-mono bg-teal-950/80 border border-teal-700/60 text-teal-300 px-2.5 py-0.5 rounded-full">
                          16:9 LANDSCAPE (1200x675)
                        </span>
                      </div>

                      {/* Mockup Canvas */}
                      <div className="relative rounded-xl overflow-hidden aspect-video bg-gradient-to-tr from-slate-950 via-slate-900 to-emerald-950 border border-slate-700 flex flex-col items-center justify-center p-6 text-center shadow-inner">
                        <div className="w-14 h-14 rounded-2xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-300 mb-2">
                          <ImageIcon className="w-7 h-7" />
                        </div>
                        <span className="text-sm font-bold text-white">
                          Bespoke Editorial Visual Rendered
                        </span>
                        <span className="text-xs text-slate-300 max-w-sm mt-1 line-clamp-1">
                          {current.mockData.altText}
                        </span>

                        {/* Floating badges on image */}
                        <div className="absolute bottom-2.5 left-2.5 bg-slate-950/90 border border-slate-700/80 px-2 py-0.5 rounded text-[10px] font-mono text-emerald-400 font-bold">
                          {current.mockData.compressedSize} (Under 100 KB)
                        </div>
                        <div className="absolute bottom-2.5 right-2.5 bg-slate-950/90 border border-slate-700/80 px-2 py-0.5 rounded text-[10px] font-mono text-emerald-300 font-bold">
                          97% Bandwidth Saved
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                        <span className="text-[10px] font-mono text-slate-400 block mb-0.5">
                          PAGE SPEED COMPATIBILITY:
                        </span>
                        <span className="text-emerald-400 font-bold">100/100 Core Web Vitals (LCP Safe)</span>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                        <span className="text-[10px] font-mono text-slate-400 block mb-0.5">
                          TYPOGRAPHY INTEGRITY:
                        </span>
                        <span className="text-slate-200 font-bold">100% Text-Free & Clean</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STAGE 5: 8-GATE QA VISUAL SIMULATION ── */}
                {activeStage === 4 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-amber-400 font-bold">
                          // 8 FAIL-CLOSED QA INSPECTION GATES
                        </span>
                        <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-700/60 px-2.5 py-0.5 rounded-full">
                          ALL 8 GATES: PASSED (100%)
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {current.mockData.gates?.map((gt, i) => (
                          <div
                            key={i}
                            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-2 text-xs"
                          >
                            <span className="w-4 h-4 rounded-full bg-emerald-950 border border-emerald-500 text-emerald-400 flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                              ✓
                            </span>
                            <div className="space-y-0.5">
                              <span className="font-bold text-white text-[11px]">{gt.name}</span>
                              <p className="text-[10px] text-slate-400 line-clamp-1">{gt.detail}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-emerald-950/30 border border-emerald-800/60 p-3 rounded-xl flex items-center justify-between text-xs">
                      <span className="text-emerald-300 font-medium flex items-center gap-1.5">
                        <Shield className="w-4 h-4 text-emerald-400" />
                        Zero risk of spam penalties or shallow content flags.
                      </span>
                      <span className="font-mono font-bold text-emerald-400 uppercase text-[11px]">
                        PUBLISH APPROVED
                      </span>
                    </div>
                  </div>
                )}

                {/* ── STAGE 6: WORDPRESS PUBLISHING VISUAL SIMULATION ── */}
                {activeStage === 5 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-emerald-400 font-bold">
                          // WORDPRESS REST API DISPATCH
                        </span>
                        <div className="flex items-center gap-1.5 bg-emerald-900/60 border border-emerald-500 text-emerald-300 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                          <span>RankMath SEO:</span>
                          <span className="text-white bg-emerald-600 px-1.5 py-0.2 rounded font-black">91/100</span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                        <div className="text-[11px] text-emerald-400 font-mono">
                          {current.mockData.publishedUrl}
                        </div>
                        <h4 className="text-sm font-bold text-white">
                          Best CRM Software for Small Business 2026: Definitive Guide & Pricing
                        </h4>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {current.mockData.metaDescription}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs pt-1">
                        <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 text-[11px]">
                          <span className="text-slate-400 block text-[10px]">FOCUS KEYWORD:</span>
                          <span className="text-white font-medium truncate block">{current.mockData.focusKeyword}</span>
                        </div>
                        <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 text-[11px]">
                          <span className="text-slate-400 block text-[10px]">WP POST ID:</span>
                          <span className="text-emerald-400 font-mono font-bold">#{current.mockData.wpPostId} (Live)</span>
                        </div>
                        <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 text-[11px] col-span-2 sm:col-span-1">
                          <span className="text-slate-400 block text-[10px]">CONNECTION:</span>
                          <span className="text-emerald-400 font-medium">REST API + App Pass</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Terminal Footer */}
              <div className="pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400 border-t border-slate-800 relative z-10">
                <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Pipeline Stage {current.number} Verified · Autonomous Execution</span>
                </span>

                <Link
                  href="/login"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/30 transition hover:scale-103"
                >
                  <span>Run This Pipeline Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ── VIEW MODE 2: HIGH-LEVEL ARCHITECTURE FLOWCHART ── */}
        {viewMode === "flowchart" && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 animate-fadeIn text-white">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold">
                END-TO-END FLOW ARCHITECTURE
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                How All 6 Engines Coordinate Behind The Scenes
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Every request flows linearly through safety, generation, and publishing layers to guarantee search engine compliance.
              </p>
            </div>

            {/* Visual Connected Horizontal Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 relative">
              {stages.map((st, i) => {
                const Icon = st.icon;
                return (
                  <div
                    key={st.id}
                    onClick={() => {
                      setActiveStage(i);
                      setViewMode("interactive");
                    }}
                    className="p-5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-emerald-500/80 transition-all hover:scale-102 cursor-pointer group space-y-3 relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${st.color} text-white flex items-center justify-center font-bold text-xs shadow-md`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-mono text-xs text-slate-500 font-bold">
                        STEP {st.number}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                        {st.title}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {st.tagline}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-slate-900 text-[11px] text-slate-500">
                      <span>{st.agent.name}</span>
                      <span className="text-emerald-400 group-hover:translate-x-1 transition-transform">
                        Inspect →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Flowchart Output Result Banner */}
            <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/90 border border-emerald-500/30 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <div className="text-sm font-bold text-white flex items-center justify-center sm:justify-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Result: 100% Hands-Free WordPress Content Engine</span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Publishes on schedule · RankMath 85+ score guaranteed · Drip feed or drafts
                </p>
              </div>

              <Link href="/login" className="shrink-0">
                <Button className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-600/30">
                  <span>Start Publishing Free</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
