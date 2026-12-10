import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.APP_URL ||
  "https://wpautoposter.com"
).replace(/\/+$/, "");

export const SITE_NAME = "WPAutoPoster";
export const CONTACT_EMAIL = "amitkumarteam90@gmail.com";
export const BRAND_LOGO_URL = `${SITE_URL}/mainlogo.png`;
export const BRAND_ICON_URL = `${SITE_URL}/favicon.png`;
export const DEFAULT_OG_IMAGE_PATH = "/opengraph-image";

export const DEFAULT_KEYWORDS = [
  "WPAutoPoster",
  "WordPress content automation",
  "AI blog writer for WordPress",
  "RankMath 85+ automation",
  "autonomous SEO publishing",
  "WordPress REST API autoblogging",
  "automated WordPress scheduler",
  "AI SEO article generator",
  "multi-site WordPress publishing",
  "WordPress featured image AI",
];

interface PageSeoOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  noIndex = false,
}: PageSeoOptions): Metadata {
  const normalizedPath = path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath === "/" ? "" : normalizedPath}`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: keywords || DEFAULT_KEYWORDS,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: `${SITE_URL}${DEFAULT_OG_IMAGE_PATH}`,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} – Autonomous WordPress SEO & Publishing Engine`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}${DEFAULT_OG_IMAGE_PATH}`],
    },
  };
}

export const NOINDEX_METADATA: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export function buildOrganizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: BRAND_LOGO_URL,
    },
    email: CONTACT_EMAIL,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: CONTACT_EMAIL,
        availableLanguage: ["English", "Hindi"],
      },
    ],
  };
}

export function buildWebSiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    description:
      "Autonomous WordPress content operations platform powered by 6 specialized AI agents with RankMath 85+ optimization.",
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
  };
}

export function buildSoftwareApplicationJsonLd() {
  return {
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/#software`,
    name: SITE_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: SITE_URL,
    image: `${SITE_URL}${DEFAULT_OG_IMAGE_PATH}`,
    description:
      "Turn raw keywords into fact-checked, long-form WordPress articles with AI-crafted WebP featured images, automated RankMath 85+ meta tags, and 24/7 WordPress REST API drip scheduling.",
    featureList: [
      "6-Agent Multi-Stage Autonomous Publishing Pipeline",
      "Native RankMath 85+ SEO Optimization without WordPress Plugins",
      "Stage 2 Fact Research & Live Citation Grounding",
      "Sub-100 KB AI Studio WebP Featured Images",
      "Dynamic Prompt Studio with Custom Brand Voices",
      "Multi-Site Agency Management & Drip Scheduling",
    ],
    offers: [
      {
        "@type": "Offer",
        name: "Free Trial",
        price: "0",
        priceCurrency: "USD",
        description: "3 Articles Free Trial, 1 Connected WordPress Project, RankMath 85+ Guaranteed",
      },
      {
        "@type": "Offer",
        name: "Starter Plan",
        price: "999",
        priceCurrency: "INR",
        description: "30 Articles per month, 1 WordPress Project, Daily Drip Autopilot (or $10 USDT)",
      },
      {
        "@type": "Offer",
        name: "Pro Publisher Plan",
        price: "2499",
        priceCurrency: "INR",
        description: "100 Articles per month, up to 5 WordPress Projects, Multi-Model Gemini + OpenAI (or $25 USDT)",
      },
      {
        "@type": "Offer",
        name: "Agency Scale Plan",
        price: "6999",
        priceCurrency: "INR",
        description: "300 Articles per month, up to 25 Client Websites, Multi-Tenant Isolation (or $70 USDT)",
      },
    ],
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}
