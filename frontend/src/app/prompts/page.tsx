import type { Metadata } from "next";
import { PromptStudioTab } from "@/components/dashboard/PromptStudioTab";
import { NOINDEX_METADATA } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Prompt Studio",
  ...NOINDEX_METADATA,
};

export default function PromptsPage() {
  return <PromptStudioTab />;
}
