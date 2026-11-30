"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import { WorkflowFlowchart } from "@/components/landing/WorkflowFlowchart";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  Zap,
  Shield,
  Layers,
  Search,
  PenTool,
  Image as ImageIcon,
  Clock,
  Sliders,
  Star,
  Check,
  X,
  Globe,
  Workflow,
} from "lucide-react";

export function LandingPage() {

  // ── ROI CALCULATOR STATE ──
  const [monthlyArticles, setMonthlyArticles] = useState(60);
  const freelanceCost = monthlyArticles * 50;
  const platformCost = monthlyArticles <= 30 ? 10 : monthlyArticles <= 100 ? 25 : 70;
  const hoursSaved = Math.round(monthlyArticles * 3.5);
  const netSavings = freelanceCost - platformCost;

  // ── 6 AUTONOMOUS AGENTS (MULTI-AGENT CREW) ──
  const agentTeam = [
    {
      name: "Agent Orion",
      role: "Keyword & Intent Shield",
      icon: Search,
      action: "Analyzes search intent (TOFU/BOFU) & guarantees 0% cannibalization",
      color: "text-blue-600 bg-blue-50 border-blue-200",
    },
    {
      name: "Agent Veritas",
      role: "Fact Grounding & Citations",
      icon: Layers,
      action: "Queries live web sources for verified benchmarks with zero hallucinations",
      color: "text-sky-700 bg-sky-50 border-sky-200",
    },
    {
      name: "Agent Minerva",
      role: "Senior AI Author",
      icon: PenTool,
      action: "Drafts 2,400+ words with dense H2/H3s & anti-fluff editorial filter",
      color: "text-emerald-700 bg-emerald-50 border-emerald-200",
    },
    {
      name: "Agent DaVinci",
      role: "AI Art Director",
      icon: ImageIcon,
      action: "Renders 16:9 landscape visual compressed under 100 KB WebP",
      color: "text-teal-700 bg-teal-50 border-teal-200",
    },
    {
      name: "Agent Aegis",
      role: "8 QA Gates Auditor",
      icon: Shield,
      action: "Enforces 8 fail-closed compliance gates before publishing is authorized",
      color: "text-amber-600 bg-amber-50 border-amber-200",
    },
    {
      name: "Agent Hermes",
      role: "WordPress Publisher",
      icon: Zap,
      action: "Executes REST API upload & writes RankMath 85+ score into metadata",
      color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      <PublicNavbar />

      {/* ── TOP ANNOUNCEMENT TICKER ── */}
      <div className="bg-slate-950 text-slate-300 border-b border-slate-800/80 py-2.5 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 overflow-hidden text-slate-300">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="font-bold text-emerald-400 uppercase tracking-wider text-[11px] shrink-0">
              Live Engine Activity:
            </span>
            <span className="truncate text-slate-300">
              Just published on authority tech site: <strong className="text-white">&quot;10 Best Noise Canceling Headphones 2026&quot;</strong> · RankMath Score: <span className="text-emerald-400 font-bold">91/100</span> · 2,480 words in 42s
            </span>
          </div>
          <div className="hidden lg:flex items-center gap-4 text-slate-400 font-medium text-[11px] shrink-0">
            <span className="bg-slate-900 px-2.5 py-0.5 rounded-full border border-emerald-500/30 text-emerald-300 font-bold">
              ⚡ Multi-Agent Pipeline
            </span>
            <span>🛡️ Anti-Fluff Verified</span>
          </div>
        </div>
      </div>

      {/* ── HERO SECTION ── */}
      <section className="relative pt-12 md:pt-6 pb-8 md:pb-10 overflow-hidden bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(16,185,129,0.14),rgba(20,184,166,0.06),transparent_70%)]">
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-70 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50/90 border border-emerald-200/90 text-emerald-900 text-xs font-bold shadow-xs">
            <Sparkles className="w-4 h-4 text-emerald-600 animate-spin" style={{ animationDuration: "5s" }} />
            <span>Autonomous Content Ops · RankMath 85+ Guaranteed · Drip Scheduling</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-950 tracking-tight max-w-5xl mx-auto leading-[1.08]">
            Publish 100+ Rank-Ready SEO Articles Directly to WordPress on{" "}
            <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
              Full Autopilot
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-base sm:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed font-normal">
            Turn raw keywords into in-depth, fact-checked, beautifully formatted articles with
            AI-crafted featured images, automated RankMath meta tags, and smart drip scheduling.
          </p>

          {/* ── OPTIMIZED HERO CTA BUTTONS ── */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-1">
            <Link href="/login" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto h-12 sm:h-13 px-7 sm:px-8 text-sm sm:text-base font-bold rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-xl shadow-emerald-600/25 transition-all hover:scale-102 flex items-center justify-center gap-2"
              >
                <span>Start Free Trial (3 Posts Free)</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <a href="#workflow" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto h-12 sm:h-13 px-6 sm:px-7 text-sm sm:text-base font-bold rounded-xl border border-slate-300 hover:border-emerald-500/60 bg-white hover:bg-emerald-50/40 text-slate-800 shadow-xs transition-all hover:scale-101 flex items-center justify-center gap-2"
              >
                <Workflow className="w-4 h-4 text-emerald-600" />
                <span>Explore 6-Stage Autonomous Engine</span>
              </Button>
            </a>
          </div>

          {/* Trust Highlights */}
          <div className="pt-1 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs sm:text-sm text-slate-600 font-semibold">
            <span className="flex items-center gap-1.5 text-slate-700">
              <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> 3 Articles Free Trial
            </span>
            <span className="flex items-center gap-1.5 text-slate-700">
              <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> No Credit Card Required
            </span>
            <span className="flex items-center gap-1.5 text-slate-700">
              <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Connects in 30 Seconds (No Plugin)
            </span>
            <span className="flex items-center gap-1.5 text-slate-700">
              <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> RankMath 85+ Guaranteed
            </span>
          </div>
        </div>
      </section>

      {/* ── WORKFLOW SECTION (JUST BELOW HERO) ── */}
      <WorkflowFlowchart />

      {/* ── INTERACTIVE ROI CALCULATOR (LIGHT THEME) ── */}
      <section className="py-12 md:py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3 max-w-3xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Interactive ROI Calculator
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              See How Much Time &amp; Money Autopilot Saves You
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Freelance writers charge $40 to $100 per 2,000-word article. Compare that against automated AI publishing:
            </p>
          </div>

          <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-xl space-y-8">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div>
                  <label className="text-sm font-bold text-slate-900 block">
                    How many articles do you want to publish per month?
                  </label>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Click a preset tier or drag the slider to calculate instant savings:
                  </p>
                </div>
                <div className="text-2xl font-black text-emerald-800 bg-emerald-50 px-4 py-1.5 rounded-xl border border-emerald-200 shrink-0">
                  {monthlyArticles} articles / month
                </div>
              </div>

              {/* Interactive Preset Buttons */}
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { count: 10, label: "10 / mo · Casual Blog" },
                  { count: 30, label: "30 / mo · Starter" },
                  { count: 60, label: "60 / mo · Growth" },
                  { count: 100, label: "100 / mo · Pro Publisher" },
                  { count: 300, label: "300 / mo · Authority Network" },
                ].map((preset) => (
                  <button
                    key={preset.count}
                    type="button"
                    onClick={() => setMonthlyArticles(preset.count)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      monthlyArticles === preset.count
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-2 ring-emerald-500/20"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <input
                type="range"
                min="10"
                max="300"
                step="5"
                value={monthlyArticles}
                onChange={(e) => setMonthlyArticles(parseInt(e.target.value, 10))}
                className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <div className="flex justify-between text-xs text-slate-500 font-semibold">
                <span>10 articles/mo (Casual Blog)</span>
                <span>100 articles/mo (Pro Publisher)</span>
                <span>300 articles/mo (Authority Network)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-slate-100">
              <div className="bg-rose-50/60 p-5 rounded-2xl border border-rose-200/80 space-y-1.5">
                <div className="text-xs font-bold text-rose-800">Traditional Freelance Writers</div>
                <div className="text-2xl sm:text-3xl font-black text-rose-600">
                  ${freelanceCost.toLocaleString()}
                  <span className="text-xs font-normal text-slate-500">/mo</span>
                </div>
                <div className="text-xs text-slate-600">Based on standard $50/article rate</div>
              </div>

              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 text-white space-y-1.5 shadow-md">
                <div className="text-xs font-bold text-emerald-400">WPAutoPoster Cost</div>
                <div className="text-2xl sm:text-3xl font-black text-white">
                  ${platformCost}
                  <span className="text-xs font-normal text-slate-400">/mo</span>
                </div>
                <div className="text-xs text-slate-300 font-semibold">Includes RankMath 85+ &amp; AI images</div>
              </div>

              <div className="bg-emerald-50/60 p-5 rounded-2xl border border-emerald-200 space-y-1.5">
                <div className="text-xs font-bold text-emerald-800">Your Net Monthly Savings</div>
                <div className="text-2xl sm:text-3xl font-black text-emerald-600">
                  ${netSavings.toLocaleString()}
                  <span className="text-xs font-normal text-slate-500">/mo</span>
                </div>
                <div className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Saves ~{hoursSaved} hours of writing time
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CORE FEATURES GRID ── */}
      <section id="features" className="py-20 md:py-28 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center space-y-3 max-w-3xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Built for Scale &amp; Performance
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Enterprise SEO Capabilities Out of the Box
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Everything you need to automate your WordPress editorial calendar without sacrificing quality, search rankings, or brand voice.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center font-bold">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">RankMath 85+ SEO Guarantee</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Automatically attaches primary focus keywords, writes meta descriptions under 155 characters, injects heading kebab-case IDs, and registers the verified 85+ score in WordPress post meta.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Multi-Stage Anti-Fluff Engine</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dedicated editing stage removes repetitive phrasing and generic filler words. Ensures focus keyword appears naturally in the opening 100 words with dense H2/H3 subheadings and structured FAQs.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-3">
              <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <ImageIcon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">AI Studio Featured Images</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Generates high-resolution featured hero images without broken letters or text artifacts. Automatically uploads to your WordPress media library and binds it as the post featured media.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-3">
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Autonomous Drip Scheduler</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Set your daily quota and publishing times. The built-in cron engine automatically picks queued keywords and publishes articles seamlessly around the clock without manual intervention.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-3">
              <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                <Sliders className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Dynamic Prompt Studio</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Choose between Professional, Conversational, Educational, or Bold tone presets. Inject custom brand voice guidelines, specific currency requirements, or edit raw prompts anytime.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-3">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Agency &amp; Multi-Tenant Ready</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built with full tenant isolation. Supports individual team quotas, custom WordPress credentials per user, PayU and USDT crypto billing, and role-based access control.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── COMPARISON TABLE ── */}
      <section className="py-20 md:py-28 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Why Creators Choose Autopilot
            </span>
            <h2 className="text-3xl font-black text-slate-950">
              WPAutoPoster vs. Traditional Alternatives
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <thead>
                <tr className="bg-slate-50 text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-200">
                  <th className="p-4">Feature / Capability</th>
                  <th className="p-4 bg-emerald-50 text-emerald-950 border-x border-emerald-200 font-extrabold">
                    WPAutoPoster (wpautoposter.com)
                  </th>
                  <th className="p-4">Manual Freelance Writers</th>
                  <th className="p-4">Generic ChatGPT Copy-Paste</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                <tr>
                  <td className="p-4 font-semibold text-slate-800">Cost Per 2,000-Word Article</td>
                  <td className="p-4 bg-emerald-50/40 font-bold text-emerald-800 border-x border-emerald-100">
                    ~$0.30 – $0.90 / post
                  </td>
                  <td className="p-4 text-slate-500">$40 – $100 / post</td>
                  <td className="p-4 text-slate-500">Free, but hours of manual work</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-800">WordPress Upload &amp; Publishing</td>
                  <td className="p-4 bg-emerald-50/40 font-bold text-emerald-700 border-x border-emerald-100 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Fully Automated 1-Click
                  </td>
                  <td className="p-4 text-slate-500">Manual copy-paste by you</td>
                  <td className="p-4 text-slate-500">Manual copy-paste by you</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-800">RankMath SEO 85+ Optimization</td>
                  <td className="p-4 bg-emerald-50/40 font-bold text-emerald-700 border-x border-emerald-100 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Native (Focus keyword &amp; meta)
                  </td>
                  <td className="p-4 text-slate-500">Inconsistent / depends on writer</td>
                  <td className="p-4 text-red-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-red-500 stroke-[3]" /> None (Manual configuration)
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-800">AI Featured Image Generation</td>
                  <td className="p-4 bg-emerald-50/40 font-bold text-emerald-700 border-x border-emerald-100 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Included &amp; Auto-Attached
                  </td>
                  <td className="p-4 text-slate-500">Extra charge for stock photos</td>
                  <td className="p-4 text-red-500 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-red-500 stroke-[3]" /> None
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-800">Fact-Checking &amp; Grounding</td>
                  <td className="p-4 bg-emerald-50/40 font-bold text-emerald-700 border-x border-emerald-100 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Stage 2 Research Agent
                  </td>
                  <td className="p-4 text-slate-500">Variable accuracy</td>
                  <td className="p-4 text-amber-600">Frequent hallucinations</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── PRICING SECTION ── */}
      <section id="pricing" className="py-20 md:py-28 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="text-center space-y-3 max-w-3xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Simple, Transparent Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Start Free, Scale as Your Traffic Explodes
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Every plan includes full RankMath 85+ optimization, AI featured images, automated scheduling, and Prompt Studio access.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Free Trial */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Free Trial</h3>
                  <p className="text-xs text-slate-500">Test the platform risk-free</p>
                </div>
                <div className="text-3xl font-black text-slate-900">$0</div>

                {/* Project Allowance Pill */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold border border-slate-200 w-full justify-center">
                  <Globe className="w-3.5 h-3.5 text-slate-600" />
                  <span>1 Project / WordPress Site</span>
                </div>

                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> 3 Articles Free Trial
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> 1 Connected WordPress Project
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> RankMath 85+ Score Guaranteed
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Prompt Studio Access
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Connects in 30s (No Plugin)
                  </li>
                </ul>
              </div>

              <Link href="/login">
                <Button variant="outline" className="w-full h-11 border-slate-300 hover:border-slate-400 text-slate-800 font-bold text-xs rounded-xl">
                  Get Started Free
                </Button>
              </Link>
            </div>

            {/* Starter Plan */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Starter</h3>
                  <p className="text-xs text-slate-500">For bloggers &amp; niche sites</p>
                </div>
                <div className="text-3xl font-black text-slate-900">
                  ₹999 <span className="text-xs font-normal text-slate-500">/mo (or $10 USDT)</span>
                </div>

                {/* Project Allowance Pill */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 text-blue-900 text-xs font-bold border border-blue-200 w-full justify-center">
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  <span>1 Project / WordPress Site</span>
                </div>

                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> 30 Articles / month
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> 1 Connected WordPress Project
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Full RankMath Optimization
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Automated AI Research &amp; Citations
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Featured Images (&lt; 100 KB WebP)
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Automated Daily Drip Autopilot
                  </li>
                </ul>
              </div>

              <Link href="/login">
                <Button className="w-full h-11 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl">
                  Choose Starter
                </Button>
              </Link>
            </div>

            {/* Pro Publisher Plan */}
            <div className="bg-gradient-to-b from-emerald-50/70 via-white to-white p-6 rounded-2xl border-2 border-emerald-600 shadow-xl shadow-emerald-500/10 flex flex-col justify-between space-y-6 relative">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-emerald-600 text-[10px] font-black text-white uppercase tracking-wider shadow-md">
                Most Popular
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-black text-emerald-950">Pro Publisher</h3>
                  <p className="text-xs text-emerald-700">For scaling content sites</p>
                </div>
                <div className="text-3xl font-black text-slate-900">
                  ₹2,499 <span className="text-xs font-normal text-slate-500">/mo (or $25 USDT)</span>
                </div>

                {/* Project Allowance Pill */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-100/90 text-emerald-950 text-xs font-black border border-emerald-300 w-full justify-center shadow-xs">
                  <Layers className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Up to 5 Projects / Separate Sites</span>
                </div>

                <ul className="space-y-2 text-xs text-slate-700 font-semibold">
                  <li className="flex items-center gap-2 text-emerald-950">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> 100 Articles / month
                  </li>
                  <li className="flex items-center gap-2 text-emerald-950">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Up to 5 WordPress Projects
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Independent Queues &amp; Prompts per Site
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Instant 1-Click Project Switcher
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Multi-Model (Gemini + OpenAI)
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Priority Drip Scheduling
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Priority Support
                  </li>
                </ul>
              </div>

              <Link href="/login">
                <Button className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-md shadow-emerald-600/25">
                  Upgrade to Pro
                </Button>
              </Link>
            </div>

            {/* Agency Scale Plan */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Agency Scale</h3>
                  <p className="text-xs text-slate-500">For digital agencies &amp; networks</p>
                </div>
                <div className="text-3xl font-black text-slate-900">
                  ₹6,999 <span className="text-xs font-normal text-slate-500">/mo (or $70 USDT)</span>
                </div>

                {/* Project Allowance Pill */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-50 text-purple-900 text-xs font-black border border-purple-200 w-full justify-center shadow-xs">
                  <Layers className="w-3.5 h-3.5 text-purple-700" />
                  <span>Up to 25 Projects / Client Sites</span>
                </div>

                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> 300 Articles / month
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Up to 25 Projects / Client Websites
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Multi-Tenant Isolation (Keys &amp; Quotas)
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> High-Speed Batch CSV Ingestion
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Custom Prompt Studio per Project
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Dedicated 1-on-1 Agency Support
                  </li>
                </ul>
              </div>

              <Link href="/login">
                <Button variant="outline" className="w-full h-11 border-slate-300 hover:border-slate-400 text-slate-800 font-bold text-xs rounded-xl">
                  Choose Agency
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── HIGH-CONVERTING FINAL CTA SECTION ── */}
      <section className="py-20 md:py-28 bg-white relative overflow-hidden border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/80 text-white p-8 sm:p-14 lg:p-16 shadow-2xl border border-emerald-500/20 overflow-hidden text-center space-y-8">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-4 max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 text-xs font-bold shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>START DOMINATING SEARCH RANKINGS WITH WPAUTOPOSTER</span>
              </div>

              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-[1.12]">
                Publish 100+ Rank-Ready Articles Directly to WordPress
              </h2>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
                Connect your WordPress site in 30 seconds via REST API. Let WPAutoPoster research, draft, compress visuals under 100 KB, and publish your content with RankMath 85+ score guaranteed.
              </p>
            </div>

            {/* CTAs */}
            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <Link href="/login" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto h-12 sm:h-13 px-8 text-sm sm:text-base font-bold rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-xl shadow-emerald-600/30 transition-all hover:scale-102 flex items-center justify-center gap-2"
                >
                  <span>Start Free Trial (3 Posts Free)</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#pricing" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto h-12 sm:h-13 px-8 text-sm sm:text-base font-bold rounded-xl border border-slate-700 hover:border-emerald-500/50 bg-slate-900/90 hover:bg-slate-800 text-slate-200 transition-all flex items-center justify-center gap-2"
                >
                  <span>View All Plans</span>
                </Button>
              </a>
            </div>

            {/* Trust Footnotes */}
            <div className="relative z-10 pt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400 font-medium">
              <span className="flex items-center gap-1.5 text-slate-300">
                <Check className="w-4 h-4 text-emerald-400 stroke-[3]" /> 3 Free Trial Articles
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <Check className="w-4 h-4 text-emerald-400 stroke-[3]" /> No Plugin Required
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <Check className="w-4 h-4 text-emerald-400 stroke-[3]" /> RankMath 85+ Score
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <Check className="w-4 h-4 text-emerald-400 stroke-[3]" /> wpautoposter.com
              </span>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
