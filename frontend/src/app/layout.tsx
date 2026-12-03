import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/auth-context";
import { ProjectProvider } from "@/context/project-context";
import { ToastProvider } from "@/components/ui/toast";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { WhatsAppSupportButton } from "@/components/public/WhatsAppSupportButton";

export const metadata: Metadata = {
  title: "WPAutoPoster — Autonomous AI WordPress Publishing Platform",
  description: "Publish 100+ Rank-Ready SEO Articles Directly to WordPress on Full Autopilot with WPAutoPoster (wpautoposter.com)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressContentEditableWarning>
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
