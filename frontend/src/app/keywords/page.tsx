import type { Metadata } from "next";
import { KeywordsTab } from "@/components/dashboard/KeywordsTab";
import { NOINDEX_METADATA } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Keywords Manager",
  ...NOINDEX_METADATA,
};

export default function KeywordsPage() {
  return <KeywordsTab />;
}
