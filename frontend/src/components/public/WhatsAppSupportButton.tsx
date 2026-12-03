"use client";

import React from "react";

const WHATSAPP_SUPPORT_URL = "https://wa.me/917755089819";

export function WhatsAppSupportButton() {
  return (
    <a
      href={WHATSAPP_SUPPORT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Live Support on WhatsApp"
      title="Chat with WPAutoPoster Live Support on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 inline-flex items-center gap-3 rounded-full bg-slate-950/95 hover:bg-slate-900 text-white p-1.5 sm:pr-4 border border-emerald-500/35 hover:border-emerald-400/70 shadow-2xl shadow-slate-950/40 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-emerald-600/25 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
    >
      {/* WhatsApp Brand Icon Circle with Live Online Pulse */}
      <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#25D366] to-[#128C7E] shadow-md shadow-emerald-600/30 shrink-0 transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 32 32"
          fill="currentColor"
          aria-hidden="true"
          className="h-6 w-6 text-white"
        >
          <path d="M16.002 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.46 1.71 6.398L3.2 28.8l6.588-1.682A12.74 12.74 0 0 0 16.002 28.8c7.058 0 12.798-5.742 12.798-12.8s-5.74-12.8-12.798-12.8zm0 23.438c-1.99 0-3.936-.534-5.636-1.544l-.404-.24-3.91.998 1.044-3.812-.262-.418a10.6 10.6 0 0 1-1.63-5.622c0-5.862 4.77-10.632 10.632-10.632 2.84 0 5.51 1.106 7.516 3.114a10.562 10.562 0 0 1 3.116 7.518c0 5.862-4.77 10.638-10.466 10.638zm5.834-7.968c-.32-.16-1.894-.934-2.186-1.04-.294-.108-.508-.16-.72.16-.214.32-.826 1.04-1.014 1.254-.186.214-.374.24-.694.08-.32-.16-1.35-.498-2.572-1.586-.95-.848-1.594-1.894-1.78-2.214-.186-.32-.02-.494.14-.654.144-.144.32-.374.48-.56.16-.186.214-.32.32-.534.108-.214.054-.4-.026-.56-.08-.16-.72-1.734-.986-2.374-.26-.624-.524-.54-.72-.55l-.614-.01c-.214 0-.56.08-.854.4-.294.32-1.12 1.094-1.12 2.668s1.148 3.094 1.308 3.308c.16.214 2.256 3.446 5.468 4.832.764.33 1.36.526 1.824.674.766.244 1.464.21 2.016.126.614-.092 1.894-.774 2.16-1.52.268-.746.268-1.386.188-1.52-.08-.134-.294-.214-.614-.374z" />
        </svg>
        {/* Live Green Online Dot */}
        <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-400 border-2 border-slate-950" />
        </span>
      </span>

      {/* Label (Hidden on very small mobile to keep compact) */}
      <span className="hidden sm:flex flex-col text-left leading-tight pr-0.5">
        <span className="text-xs font-bold tracking-tight text-white">Live Support</span>
        <span className="text-[10px] font-medium text-emerald-400 flex items-center gap-1">
          <span>Chat on WhatsApp</span>
          <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
        </span>
      </span>
    </a>
  );
}
