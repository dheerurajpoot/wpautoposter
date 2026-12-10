import type { Metadata } from "next";
import { BillingTab } from "@/components/dashboard/BillingTab";
import { NOINDEX_METADATA } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Subscription & Billing",
  ...NOINDEX_METADATA,
};

export default function BillingPage() {
  return <BillingTab />;
}
