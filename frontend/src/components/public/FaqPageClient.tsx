"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FAQ_ITEMS } from "@/data/faq-items";
import {
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export function FaqPageClient() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [openItems, setOpenItems] = useState<Record<number, boolean>>({ 0: true });

  const toggleItem = (index: number) => {
    setOpenItems((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const filteredFaqs = FAQ_ITEMS.filter((item) => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch =
      search.trim() === "" ||
      item.q.toLowerCase().includes(search.toLowerCase()) ||
      item.a.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="wp-public-site min-h-screen flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* Header */}
        <section className="pt-20 pb-12 bg-slate-50 border-b border-slate-100">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>Help Center &amp; Knowledge Base</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-950 tracking-tight">
              Frequently Asked Questions
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              Find quick answers to common questions about setting up WordPress, achieving RankMath 85+ scores, customizing prompts, and subscription plans.
            </p>

            {/* Search Bar */}
            <div className="max-w-md mx-auto pt-2 relative">
              <Input
                type="text"
                placeholder="Search questions or keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search frequently asked questions"
                className="h-11 text-xs pl-9 pr-4 rounded-xl border-slate-300 focus:border-emerald-500 shadow-xs"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-5" />
            </div>
          </div>
        </section>

        {/* FAQ Content Area */}
        <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { id: "all", label: "All Questions" },
              { id: "wordpress", label: "WordPress Integration" },
              { id: "seo", label: "RankMath & SEO" },
              { id: "ai", label: "AI Content & Quality" },
              { id: "billing", label: "Billing & Plans" },
              { id: "security", label: "Security & Privacy" },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  selectedCategory === cat.id
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Accordion List */}
          <div className="space-y-3">
            {filteredFaqs.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                No matching questions found for &quot;{search}&quot;. Try searching with another keyword or{" "}
                <Link href="/contact" className="text-emerald-700 font-semibold underline">
                  contact our support team
                </Link>
                .
              </div>
            ) : (
              filteredFaqs.map((faq, idx) => {
                const isOpen = Boolean(openItems[idx]);
                return (
                  <div
                    key={faq.q}
                    className="border border-slate-200 rounded-xl overflow-hidden bg-white transition hover:border-slate-300"
                  >
                    <button
                      type="button"
                      onClick={() => toggleItem(idx)}
                      aria-expanded={isOpen}
                      className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 bg-slate-50/40 hover:bg-slate-50 transition"
                    >
                      <span className="text-xs sm:text-sm font-bold text-slate-900">{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="p-4 sm:p-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-white">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Support Banner */}
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Still have a question?</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Our engineering and support team is here to assist you with custom configurations, WordPress setups, or enterprise volume.
            </p>
            <div className="pt-1 flex items-center justify-center gap-3">
              <Link href="/contact">
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 shadow-md shadow-emerald-600/20">
                  Contact Support Team
                </Button>
              </Link>
              <Link href="/login">
                <Button size="sm" variant="outline" className="text-xs font-semibold px-4">
                  Start Free Trial
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
