import type { Metadata } from "next";
import { ProfileTab } from "@/components/dashboard/ProfileTab";
import { NOINDEX_METADATA } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Account Profile & Projects",
  description: "Manage your personal profile details, projects, connected WordPress sites, credentials, and subscription lifecycle.",
  ...NOINDEX_METADATA,
};

export default function ProfilePage() {
  return <ProfileTab />;
}
