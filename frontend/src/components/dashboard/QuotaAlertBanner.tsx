"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { AlertTriangle, ArrowRight, Zap, Sparkles } from "lucide-react";

export function QuotaAlertBanner() {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!user || user.role === "admin") {
    return null;
  }

  const quota = user.monthly_quota ?? 0;
  const used = user.used_this_month ?? 0;
  const remaining = Math.max(0, quota - used);

  const isExpired =
    user.subscription_status === "expired" ||
    (Boolean(user.quota_resets_at) &&
      new Date(user.quota_resets_at).getTime() <= Date.now() &&
      user.subscription_tier !== "free");
  const isOutOfCredits = remaining <= 0;

  if (!isExpired && !isOutOfCredits) {
    return null;
  }

  const isBillingPage = pathname === "/billing";

  let formattedReset = "";
  if (user.quota_resets_at) {
    try {
      const d = new Date(user.quota_resets_at);
      if (!isNaN(d.getTime())) {
        formattedReset = d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      }
    } catch {}
  }

  const tierName = (user.subscription_tier || "free").toUpperCase();

  return (
    <div
      className="relative overflow-hidden rounded-[20px] p-4 sm:p-5 shadow-md mb-6 animate-in fade-in slide-in-from-top-2 duration-300"
      style={
        isExpired
          ? {
              background: "linear-gradient(135deg, #fff4f2 0%, #ffffff 100%)",
              border: "1.5px solid #fca5a5",
            }
          : {
              background: "linear-gradient(135deg, #fff6ef 0%, #ffffff 100%)",
              border: "1.5px solid rgba(242, 122, 46, 0.55)",
            }
      }
    >
      <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start space-x-3.5">
          <div
            className="p-2.5 text-white rounded-xl shadow-sm shrink-0 mt-0.5"
            style={{
              background: isExpired
                ? "linear-gradient(135deg, #dc2626, #b91c1c)"
                : "linear-gradient(135deg, #f27a2e, #c6510c)",
            }}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-1 mb-1">
              <span
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider text-white font-mono"
                style={{ background: isExpired ? "#dc2626" : "#c6510c" }}
              >
                {isExpired ? "Subscription Expired" : "0 Credits Left"}
              </span>
              <span className="text-xs font-semibold text-[#1d293f] bg-white border border-[#1d293f]/10 px-2.5 py-0.5 rounded-full">
                {tierName} Plan ({quota} posts/mo)
              </span>
            </div>
            <h4 className="text-base font-extrabold text-[#1d293f] leading-snug">
              {isExpired
                ? `${tierName} Subscription Expired (${used}/${quota} posts used)`
                : `Monthly Publishing Limit Reached (${used}/${quota} Used)`}
            </h4>
            <p className="text-xs sm:text-sm text-[#5a6578] mt-1 max-w-2xl leading-relaxed">
              {isExpired ? (
                <>
                  Your 1-month subscription period has ended
                  {formattedReset ? (
                    <> (valid until <strong className="text-[#1d293f]">{formattedReset}</strong>)</>
                  ) : null}
                  . Automated posting and on-demand generation are paused until renewal.
                </>
              ) : (
                <>
                  You have used all publishing credits for this billing cycle.
                  {formattedReset ? (
                    <> Quota renews on <strong className="text-[#1d293f]">{formattedReset}</strong>, or upgrade now to continue publishing immediately.</>
                  ) : (
                    <> Upgrade your plan to unlock more monthly articles immediately.</>
                  )}
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1d293f]/10">
          {!isBillingPage ? (
            <Link
              href="/billing"
              className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#2563eb] hover:bg-[#1d4ed8] shadow-md transition-all"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>{isExpired ? "Renew Subscription" : "Upgrade Plan"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <a
              href="#pricing-tiers"
              className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#16a34a] hover:bg-[#15803d] shadow-md transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Select a Plan Below</span>
            </a>
          )}
          <span className="text-[11px] text-[#5a6578] font-medium mt-1">
            Instant activation &amp; credits
          </span>
        </div>
      </div>
    </div>
  );
}
