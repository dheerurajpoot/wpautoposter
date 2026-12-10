import React from "react";
import type { Metadata } from "next";
import { ContactPageClient } from "@/components/public/ContactPageClient";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  CONTACT_EMAIL,
  SITE_NAME,
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & Support – WPAutoPoster",
  description:
    "Contact the WPAutoPoster engineering and support team for WordPress REST API onboarding, Agency scale plans, billing, or technical assistance.",
  path: "/contact",
  keywords: [
    "WPAutoPoster contact",
    "WPAutoPoster support",
    "WordPress REST API setup help",
    "WPAutoPoster email support",
  ],
});

export default function ContactPage() {
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contact ${SITE_NAME}`,
    url: `${SITE_URL}/contact`,
    mainEntity: {
      "@type": "Organization",
      name: SITE_NAME,
      email: CONTACT_EMAIL,
      url: SITE_URL,
    },
  };

  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ]);

  return (
    <>
      <JsonLd data={[contactSchema, breadcrumbs]} />
      <ContactPageClient />
    </>
  );
}
