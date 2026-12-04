"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import { RedesignIcon } from "@/components/public/RedesignIcons";
import "@/styles/public-redesign.css";

const CONTACT_EMAIL = "amitkumarteam90@gmail.com";

export default function ContactPage() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(CONTACT_EMAIL).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="wp-public-site">
      <PublicNavbar />

      <main id="top">
        {/* ── EDITORIAL HERO ───────────────────────────────────────────────── */}
        <section className="sub-hero sec-grid">
          <div className="wrap">
            <span className="ey">
              <RedesignIcon name="chat" />
              <span>We&apos;re Here to Help</span>
            </span>
            <h1>
              Get in Touch with <span className="hl">Our Team</span>
            </h1>
            <p>
              Questions about WordPress REST API setup, Agency multi-site limits, billing, or custom Prompt Studio
              workflows? Reach out to us directly by email or WhatsApp.
            </p>
          </div>
        </section>

        {/* ── DIRECT CONTACT CARDS ─────────────────────────────────────────── */}
        <section>
          <div className="wrap" style={{ maxWidth: 920 }}>
            <div style={{ display: "grid", gap: 22 }}>
              {/* Primary Email Contact Card */}
              <div
                className="ed-card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                  padding: "32px 28px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 20,
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 16, minWidth: 260, flex: 1 }}>
                    <span
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 15,
                        background: "var(--peach)",
                        color: "var(--orange-ink)",
                        border: "1px solid rgba(242, 122, 46, 0.3)",
                        display: "grid",
                        placeItems: "center",
                        fontSize: 23,
                        flexShrink: 0,
                      }}
                    >
                      <RedesignIcon name="mail" />
                    </span>
                    <div>
                      <span
                        style={{
                          display: "inline-block",
                          font: '700 10.5px "JetBrains Mono", monospace',
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          color: "var(--orange-ink)",
                          marginBottom: 4,
                        }}
                      >
                        Direct Email Support
                      </span>
                      <h2 style={{ fontSize: "clamp(22px, 3vw, 28px)", fontWeight: 800, marginBottom: 6 }}>
                        Email Us Anytime
                      </h2>
                      <p style={{ margin: 0, color: "var(--mute)", fontSize: 14, maxWidth: "48ch" }}>
                        For technical support, onboarding assistance, agency plans, billing questions, or partnerships,
                        write directly to our team:
                      </p>
                    </div>
                  </div>
                </div>

                {/* Highlighted Email Strip */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 14,
                    flexWrap: "wrap",
                    padding: "16px 18px",
                    borderRadius: 14,
                    background: "var(--bg)",
                    border: "1px solid var(--line-md)",
                  }}
                >
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    style={{
                      font: '700 clamp(15px, 2.2vw, 19px) "JetBrains Mono", monospace',
                      color: "var(--blue)",
                      wordBreak: "break-all",
                    }}
                  >
                    {CONTACT_EMAIL}
                  </a>

                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="btn sm"
                      style={
                        copied
                          ? {
                              background: "var(--emerald-soft)",
                              borderColor: "#bbf7d0",
                              color: "#15803d",
                            }
                          : undefined
                      }
                    >
                      <RedesignIcon name={copied ? "check" : "mail"} />
                      <span>{copied ? "Copied Email!" : "Copy Email"}</span>
                    </button>

                    <a href={`mailto:${CONTACT_EMAIL}`} className="btn p sm">
                      <span>Send Email</span>
                      <RedesignIcon name="arrow" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Secondary Row: WhatsApp + Support Hours + Free Trial */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                  gap: 20,
                  alignItems: "stretch",
                }}
              >
                {/* WhatsApp & Hours Dark Card */}
                <div className="ed-dark-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 7,
                      alignSelf: "flex-start",
                      padding: "4px 11px",
                      borderRadius: 99,
                      background: "rgba(22, 163, 74, 0.2)",
                      border: "1px solid rgba(110, 231, 183, 0.38)",
                      color: "#6ee7b7",
                      font: '700 10.5px "JetBrains Mono", monospace',
                      letterSpacing: "0.06em",
                    }}
                  >
                    <span className="dot" style={{ width: 7, height: 7 }} />
                    <span>LIVE CHANNELS &amp; HOURS</span>
                  </div>

                  <a
                    href="https://wa.me/917755089819"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 12,
                      padding: "13px 14px",
                      borderRadius: 14,
                      background: "rgba(22, 163, 74, 0.14)",
                      border: "1px solid rgba(110, 231, 183, 0.3)",
                    }}
                  >
                    <span
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 11,
                        background: "linear-gradient(135deg, #22c55e, #16a34a)",
                        color: "#fff",
                        display: "grid",
                        placeItems: "center",
                        fontSize: 18,
                        flexShrink: 0,
                      }}
                    >
                      <RedesignIcon name="phone" />
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: "#fff" }}>WhatsApp Live Support</div>
                      <div
                        style={{
                          font: '700 13px "JetBrains Mono", monospace',
                          color: "#86efac",
                          marginTop: 2,
                        }}
                      >
                        +91 77550 89819 →
                      </div>
                      <div style={{ fontSize: 12, color: "#bac7db", marginTop: 2 }}>
                        Instant onboarding &amp; REST API troubleshooting
                      </div>
                    </div>
                  </a>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 12,
                      padding: "13px 14px",
                      borderRadius: 14,
                      background: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                    }}
                  >
                    <span
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 11,
                        background: "rgba(37, 99, 235, 0.22)",
                        color: "#93c5fd",
                        display: "grid",
                        placeItems: "center",
                        fontSize: 18,
                        flexShrink: 0,
                      }}
                    >
                      <RedesignIcon name="clock" />
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: "#fff" }}>Support Hours &amp; SLA</div>
                      <div style={{ fontSize: 12.5, color: "#d8e1ee", marginTop: 2 }}>
                        Monday – Saturday · 9:00 AM – 8:00 PM (IST / UTC+5:30)
                      </div>
                      <div
                        style={{
                          font: '600 11.5px "JetBrains Mono", monospace',
                          color: "#6ee7b7",
                          marginTop: 3,
                        }}
                      >
                        Avg. email reply: under 12 hours
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Resources Card */}
                <div
                  className="ed-card"
                  style={{
                    background: "linear-gradient(180deg, #fff6ef 0%, #ffffff 65%)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 16,
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 10 }}>
                      <span
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          background: "var(--peach)",
                          color: "var(--orange-ink)",
                          display: "grid",
                          placeItems: "center",
                          fontSize: 17,
                        }}
                      >
                        <RedesignIcon name="spark" />
                      </span>
                      <h3 style={{ fontSize: 19, fontWeight: 800 }}>Already a Customer?</h3>
                    </div>
                    <p style={{ margin: "0 0 12px", fontSize: 13.8, color: "var(--mute)", lineHeight: 1.6 }}>
                      Sign in to your dashboard and open the built-in <strong style={{ color: "var(--ink)" }}>Support</strong>{" "}
                      tab to track tickets and receive direct solutions from our team, or start your 3-article free
                      trial right away.
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <Link className="btn p sm" href="/login?mode=signup">
                      <span>Start Free Trial</span>
                      <RedesignIcon name="arrow" />
                    </Link>
                    <Link className="btn sm" href="/login?mode=signin">
                      Open Support Portal
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
