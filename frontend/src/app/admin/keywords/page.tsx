import React, { Suspense } from "react";
import { AdminKeywordsTab } from "@/components/admin/AdminKeywordsTab";

export default function AdminKeywordsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-xs text-slate-400">
          Loading Global Keywords &amp; Schedules...
        </div>
      }
    >
      <AdminKeywordsTab />
    </Suspense>
  );
}
