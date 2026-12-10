import type { Metadata } from "next";
import { SettingsTab } from "@/components/dashboard/SettingsTab";
import { NOINDEX_METADATA } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Connect & Settings",
  ...NOINDEX_METADATA,
};

export default function SettingsPage() {
  return <SettingsTab />;
}
