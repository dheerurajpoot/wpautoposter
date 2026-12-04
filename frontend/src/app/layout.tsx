import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/auth-context";
import { ProjectProvider } from "@/context/project-context";
import { ToastProvider } from "@/components/ui/toast";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { WhatsAppSupportButton } from "@/components/public/WhatsAppSupportButton";

export const metadata: Metadata = {
  title: "WPAutoPoster – Publish 100+ Rank-Ready Articles on Autopilot",
  description:
    "Turn raw keywords into fact-checked, long-form WordPress articles with AI-crafted featured images, automated RankMath meta tags, and smart drip scheduling.",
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
