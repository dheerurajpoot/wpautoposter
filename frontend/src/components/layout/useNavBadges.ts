"use client";

import { useEffect, useState } from "react";
import { apiFetch, UserProfile } from "@/lib/api";

export interface NavBadgeCounts {
  pendingCryptoCount: number;
  userUnreadSupport: number;
  adminUnreadSupport: number;
}

export function useNavBadges(user: UserProfile | null): NavBadgeCounts {
  const [counts, setCounts] = useState<NavBadgeCounts>({
    pendingCryptoCount: 0,
    userUnreadSupport: 0,
    adminUnreadSupport: 0,
  });

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const refreshBadges = async () => {
      try {
        const supportPromise = apiFetch<{ unreadCount?: number }>("/api/dashboard/support/tickets")
          .then((d) => d?.unreadCount || 0)
          .catch(() => 0);

        const cryptoPromise =
          user.role === "admin"
            ? apiFetch<any>("/api/admin/crypto/pending")
                .then((d) => d?.payments?.length || d?.pending?.length || 0)
                .catch(() => 0)
            : Promise.resolve(0);

        const adminSupportPromise =
          user.role === "admin"
            ? apiFetch<{ stats?: { unreadByAdmin?: number } }>("/api/admin/support/tickets")
                .then((d) => d?.stats?.unreadByAdmin || 0)
                .catch(() => 0)
            : Promise.resolve(0);

        const [userUnreadSupport, pendingCryptoCount, adminUnreadSupport] = await Promise.all([
          supportPromise,
          cryptoPromise,
          adminSupportPromise,
        ]);

        if (!cancelled) {
          setCounts({ userUnreadSupport, pendingCryptoCount, adminUnreadSupport });
        }
      } catch {}
    };

    refreshBadges();
    if (typeof window !== "undefined") {
      window.addEventListener("support-updated", refreshBadges);
      return () => {
        cancelled = true;
        window.removeEventListener("support-updated", refreshBadges);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [user]);

  return counts;
}
