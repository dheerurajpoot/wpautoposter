"use client";

import React from "react";

export type RedesignIconName =
  | "spark"
  | "arrow"
  | "check"
  | "bolt"
  | "shield"
  | "img"
  | "clock"
  | "sliders"
  | "trend"
  | "search"
  | "book"
  | "pen"
  | "layers"
  | "x"
  | "chevL"
  | "chevR"
  | "pause"
  | "play"
  | "refresh"
  | "chat"
  | "globe"
  | "menu"
  | "mail"
  | "lock"
  | "user"
  | "eye"
  | "eyeOff"
  | "phone";

export function RedesignIcon({
  name,
  className = "i",
}: {
  name: RedesignIconName;
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {name === "spark" && (
        <>
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
          <path d="M19 3v4M17 5h4" />
        </>
      )}
      {name === "arrow" && <path d="M5 12h14M13 6l6 6-6 6" />}
      {name === "check" && <path d="M5 12.5l4.5 4.5L19 7.5" />}
      {name === "bolt" && <path d="M13 2L4 14h7l-1 8 9-12h-7z" />}
      {name === "shield" && <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />}
      {name === "img" && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="9" cy="9" r="1.8" />
          <path d="M21 16l-5-5-9 9" />
        </>
      )}
      {name === "clock" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      )}
      {name === "sliders" && (
        <>
          <path d="M5 4v16M12 4v16M19 4v16" />
          <path d="M3 9h4M10 15h4M17 8h4" />
        </>
      )}
      {name === "trend" && (
        <>
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M15 7h6v6" />
        </>
      )}
      {name === "search" && (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.5-4.5" />
        </>
      )}
      {name === "book" && (
        <>
          <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z" />
          <path d="M8 7h7" />
        </>
      )}
      {name === "pen" && <path d="M4 20l1-4L17 4l3 3L8 19z" />}
      {name === "layers" && (
        <>
          <path d="M12 3l9 5-9 5-9-5z" />
          <path d="M3 13l9 5 9-5" />
        </>
      )}
      {name === "x" && <path d="M6 6l12 12M18 6L6 18" />}
      {name === "chevL" && <path d="M15 6l-6 6 6 6" />}
      {name === "chevR" && <path d="M9 6l6 6-6 6" />}
      {name === "pause" && <path d="M9 5v14M15 5v14" />}
      {name === "play" && <path d="M7 4l13 8-13 8z" />}
      {name === "refresh" && (
        <path d="M4 12a8 8 0 0114-5l2 2M20 4v5h-5M20 12a8 8 0 01-14 5l-2-2M4 20v-5h5" />
      )}
      {name === "chat" && (
        <>
          <path d="M20 12a8 8 0 01-11.8 7L4 20l1.2-4A8 8 0 1120 12z" />
          <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8c-.8-.4-1.6-1.2-2-2l.8-1-1-2z" />
        </>
      )}
      {name === "globe" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
        </>
      )}
      {name === "menu" && <path d="M4 7h16M4 12h16M4 17h16" />}
      {name === "mail" && (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </>
      )}
      {name === "lock" && (
        <>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 018 0v4" />
        </>
      )}
      {name === "user" && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c1.5-4 14.5-4 16 0" />
        </>
      )}
      {name === "eye" && (
        <>
          <path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
      {name === "eyeOff" && (
        <>
          <path d="M3 3l18 18" />
          <path d="M10.6 10.6a2 2 0 002.8 2.8" />
          <path d="M9.9 5.2A10.7 10.7 0 0112 5c6.2 0 10 7 10 7a17 17 0 01-4 4.8M6.6 6.6C4 8.4 2 12 2 12s3.8 6 10 6c1.5 0 2.9-.3 4.1-.8" />
        </>
      )}
      {name === "phone" && (
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
      )}
    </svg>
  );
}
