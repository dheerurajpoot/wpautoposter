"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-context";

const WHATSAPP_SUPPORT_URL = "https://wa.me/917755089819";
const PUBLIC_ROUTES = ["/about", "/contact", "/terms", "/privacy", "/faq", "/login"];

export function WhatsAppSupportButton() {
  const { user } = useAuth();
  const pathname = usePathname();

  const isPublicPage =
    PUBLIC_ROUTES.includes(pathname || "") || ((pathname === "/" || pathname === "") && !user);
  const hasMobileBottomNav = Boolean(user && !isPublicPage);

  return (
    <a
      href={WHATSAPP_SUPPORT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Live Support on WhatsApp"
      title="Chat with WPAutoPoster Live Support on WhatsApp (+91 77550 89819)"
      style={{
        fontFamily: '"Instrument Sans", system-ui, -apple-system, sans-serif',
        backgroundColor: "#162033",
      }}
      className={`group fixed right-3.5 md:right-4 z-[35] inline-flex items-center gap-2.5 rounded-full text-white p-1.5 sm:pr-4 border border-white/15 shadow-[0_26px_64px_-20px_rgba(29,41,63,0.45)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb] ${
        hasMobileBottomNav
          ? "bottom-[78px] md:bottom-4"
          : "bottom-4"
      }`}
    >
      {/* WhatsApp Brand Icon Circle with Live Online Dot */}
      <span className="relative flex h-[38px] w-[38px] items-center justify-center rounded-full bg-gradient-to-br from-[#22c55e] to-[#16a34a] shrink-0 transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 32 32"
          fill="currentColor"
          aria-hidden="true"
          className="h-5 w-5 text-white"
        >
          <path d="M16.002 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.46 1.71 6.398L3.2 28.8l6.588-1.682A12.74 12.74 0 0 0 16.002 28.8c7.058 0 12.798-5.742 12.798-12.8s-5.74-12.8-12.798-12.8zm0 23.438c-1.99 0-3.936-.534-5.636-1.544l-.404-.24-3.91.998 1.044-3.812-.262-.418a10.6 10.6 0 0 1-1.63-5.622c0-5.862 4.77-10.632 10.632-10.632 2.84 0 5.51 1.106 7.516 3.114a10.562 10.562 0 0 1 3.116 7.518c0 5.862-4.77 10.638-10.466 10.638zm5.834-7.968c-.32-.16-1.894-.934-2.186-1.04-.294-.108-.508-.16-.72.16-.214.32-.826 1.04-1.014 1.254-.186.214-.374.24-.694.08-.32-.16-1.35-.498-2.572-1.586-.95-.848-1.594-1.894-1.78-2.214-.186-.32-.02-.494.14-.654.144-.144.32-.374.48-.56.16-.186.214-.32.32-.534.108-.214.054-.4-.026-.56-.08-.16-.72-1.734-.986-2.374-.26-.624-.524-.54-.72-.55l-.614-.01c-.214 0-.56.08-.854.4-.294.32-1.12 1.094-1.12 2.668s1.148 3.094 1.308 3.308c.16.214 2.256 3.446 5.468 4.832.764.33 1.36.526 1.824.674.766.244 1.464.21 2.016.126.614-.092 1.894-.774 2.16-1.52.268-.746.268-1.386.188-1.52-.08-.134-.294-.214-.614-.374z" />
        </svg>
        <span className="absolute top-0 right-0 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#86efac] opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#86efac] border-2 border-[#162033]" />
        </span>
      </span>

      <span className="hidden sm:flex flex-col text-left leading-tight">
        <span className="text-[13px] font-bold text-white leading-[1.2]">Live Support</span>
        <span className="text-[11px] font-medium text-[#86efac] flex items-center gap-1">
          <span>Chat on WhatsApp →</span>
        </span>
      </span>
    </a>
  );
}
