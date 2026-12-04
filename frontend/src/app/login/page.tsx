"use client";

import React, { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { AuthScreen } from "@/components/auth/AuthScreen";

function LoginContent() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (user) {
      router.push("/");
    }
  }, [user, router]);

  if (user) {
    return null;
  }

  const rawMode = (searchParams.get("mode") || "").toLowerCase();
  const initialMode: "login" | "register" | "forgot" =
    rawMode === "signup" || rawMode === "register" || rawMode === "trial" || rawMode === "plan"
      ? "register"
      : rawMode === "forgot" || rawMode === "reset"
      ? "forgot"
      : "login";

  return (
    <AuthScreen
      initialMode={initialMode}
      onSuccess={() => {
        router.push("/");
      }}
    />
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" style={{ background: "#fdf8f0" }} />}>
      <LoginContent />
    </Suspense>
  );
}
