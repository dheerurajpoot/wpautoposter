import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/auth-context";
import { ProjectProvider } from "@/context/project-context";
import { ToastProvider } from "@/components/ui/toast";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { WhatsAppSupportButton } from "@/components/public/WhatsAppSupportButton";
import { DEFAULT_KEYWORDS, DEFAULT_OG_IMAGE_PATH, SITE_NAME, SITE_URL } from "@/lib/seo";

export const viewport: Viewport = {
  themeColor: "#162033",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "WPAutoPoster – Publish 100+ Rank-Ready WordPress Articles on Autopilot",
    template: "%s | WPAutoPoster",
  },
  description:
    "Turn raw keywords into fact-checked, long-form WordPress articles with AI-crafted WebP featured images, native RankMath 85+ SEO optimization, and autonomous drip scheduling.",
  applicationName: SITE_NAME,
  keywords: DEFAULT_KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "Technology",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "WPAutoPoster – Publish 100+ Rank-Ready WordPress Articles on Autopilot",
    description:
      "6 specialized AI agents research, write, design WebP visuals, pass 8 RankMath 85+ QA checks, and publish directly to WordPress with zero plugins.",
    images: [
      {
        url: `${SITE_URL}${DEFAULT_OG_IMAGE_PATH}`,
        width: 1200,
        height: 630,
        alt: "WPAutoPoster – Autonomous WordPress SEO & Content Publishing",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WPAutoPoster – Autonomous WordPress SEO & AI Blogging",
    description:
      "Fact-checked long-form WordPress articles with RankMath 85+ optimization, WebP hero images, and 24/7 drip publishing.",
    images: [`${SITE_URL}${DEFAULT_OG_IMAGE_PATH}`],
  },
  robots: {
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
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressContentEditableWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link rel="alternate" type="text/markdown" title="LLMs Context" href="/llms.txt" />
      </head>
      <body className="min-h-screen font-sans antialiased bg-slate-50 text-slate-900" suppressHydrationWarning>
        <ToastProvider>
          <AuthProvider>
            <ProjectProvider>
              <DashboardShell>{children}</DashboardShell>
              <WhatsAppSupportButton />
            </ProjectProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
