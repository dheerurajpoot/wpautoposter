import type { Metadata } from "next";
import { SupportTab } from "@/components/dashboard/SupportTab";
import { NOINDEX_METADATA } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Support Center",
  description: "Raise a support request, report issues, and view direct solutions from the WPAutoPoster team.",
  ...NOINDEX_METADATA,
};

export default function SupportPage() {
  return <SupportTab />;
}
