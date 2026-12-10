import React from "react";
import type { Metadata } from "next";
import { FaqPageClient } from "@/components/public/FaqPageClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { FAQ_ITEMS } from "@/data/faq-items";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "FAQ – WordPress Automation, RankMath 85+ & Pricing",
  description:
    "Frequently asked questions about connecting WordPress via REST API without plugins, RankMath 85+ scoring, AI fact-checking, PayU & USDT crypto billing, and AES-256 security.",
  path: "/faq",
  keywords: [
    "WPAutoPoster FAQ",
    "RankMath 85 score automation",
    "WordPress Application Password setup",
    "AI blog fact checking",
    "WordPress auto poster pricing",
  ],
});

export default function FaqPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "FAQ", path: "/faq" },
  ]);

  return (
    <>
      <JsonLd data={[faqSchema, breadcrumbs]} />
      <FaqPageClient />
    </>
  );
}
