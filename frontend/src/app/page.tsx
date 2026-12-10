import React from "react";
import type { Metadata } from "next";
import { HomePageClient } from "@/components/landing/HomePageClient";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildOrganizationJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "WPAutoPoster – Publish 100+ Rank-Ready WordPress Articles on Autopilot",
  description:
    "Turn raw keywords into fact-checked, long-form WordPress articles with AI-crafted WebP featured images, native RankMath 85+ SEO optimization, and automated drip scheduling.",
  path: "/",
});

export default function HomePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationJsonLd(),
      buildWebSiteJsonLd(),
      buildSoftwareApplicationJsonLd(),
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <HomePageClient />
    </>
  );
}
