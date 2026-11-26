import { ProfileTab } from "@/components/dashboard/ProfileTab";

export const metadata = {
  title: "Account Profile & Settings | WP Autopilot",
  description: "Manage your personal profile details, credentials, connected WordPress site, and subscription lifecycle.",
};

export default function ProfilePage() {
  return <ProfileTab />;
}
