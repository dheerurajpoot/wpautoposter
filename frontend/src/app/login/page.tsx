import React from "react";
import type { Metadata } from "next";
import { LoginPageClient } from "@/components/auth/LoginPageClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign In or Start Free Trial",
  description:
    "Sign in to your WPAutoPoster publishing dashboard or create a free account to publish 3 RankMath 85+ WordPress articles automatically.",
  path: "/login",
  keywords: [
    "WPAutoPoster login",
    "WPAutoPoster free trial",
    "AI WordPress blog automation signup",
  ],
});

export default function LoginPage() {
  return <LoginPageClient />;
}
