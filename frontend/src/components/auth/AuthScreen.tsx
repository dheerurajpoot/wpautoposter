"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api";
import { RedesignIcon, RedesignIconName } from "@/components/public/RedesignIcons";
import "@/styles/auth-redesign.css";

interface AuthScreenProps {
  initialMode?: "login" | "register" | "forgot";
  onSuccess?: () => void;
}

interface FeaturePreview {
  icon: RedesignIconName;
  name: string;
  sub: string;
  tel: string;
  badge: string;
  title: string;
  desc: string;
  metrics: [string, string][];
}

const FEATS: FeaturePreview[] = [
  {
    icon: "trend",
    name: "RankMath 85+ Guarantee",
    sub: "Focus keyword, meta <155 chars & heading IDs",
    tel: "telemetry://stage-6.rankmath_verify",
    badge: "RankMath 91/100",
    title: "Best CRM Software for Small Business 2026",
    desc: "8/8 fail-closed QA gates cleared. Focus keyword placed in opening 100 words, FAQ JSON-LD attached, and pushed live via WordPress REST API.",
    metrics: [
      ["RANKMATH", "91 / 100"],
      ["LENGTH", "2,480 words"],
      ["DISPATCH", "3.1s REST"],
    ],
  },
  {
    icon: "book",
    name: "Fact-Checked Research",
    sub: "Live SERP & pricing checks before drafting",
    tel: "telemetry://stage-2.research_pack",
    badge: "41/41 Verified",
    title: "Live SERP & Official Vendor Pricing Grounding",
    desc: "Veritas inspects live pages, plan tiers, and citations before Minerva drafts a single sentence—blocking hallucinations at the source.",
    metrics: [
      ["SOURCES", "14 pages"],
      ["CLAIMS", "41 verified"],
      ["FRESHNESS", "< 7 days"],
    ],
  },
  {
    icon: "img",
    name: "AI Studio WebP Visuals",
    sub: "Clean hero art under 100 KB with alt tags",
    tel: "telemetry://stage-4.featured_image",
    badge: "82 KB WebP",
    title: "AI Studio Hero Art Without Text Artifacts",
    desc: "DaVinci renders crisp 1600×900 featured visuals, strips text noise, compresses below 100 KB WebP, and writes descriptive SEO alt text.",
    metrics: [
      ["FORMAT", "WebP"],
      ["SIZE", "82 KB"],
      ["TEXT CHECK", "Clean"],
    ],
  },
  {
    icon: "clock",
    name: "Drip & Multi-Site Sync",
    sub: "Publish across 1–25 sites with no plugin",
    tel: "telemetry://scheduler.multi_tenant",
    badge: "25 Sites Ready",
    title: "Autonomous Drip Queues Across Client Sites",
    desc: "Assign custom prompts, quotas, and WordPress REST credentials per site. Scheduled articles publish right on time around the clock.",
    metrics: [
      ["PLUGIN", "None needed"],
      ["SITES", "1 – 25 isolated"],
      ["UPTIME", "99.98%"],
    ],
  },
];


const isEmailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export function AuthScreen({ initialMode = "login", onSuccess }: AuthScreenProps) {
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const brandPaneRef = useRef<HTMLElement | null>(null);

  const [mode, setMode] = useState<"login" | "register" | "forgot" | "reset">(initialMode);
  const [loading, setLoading] = useState(false);

  // Left branding interactive preview
  const [activeFeat, setActiveFeat] = useState(0);
  const [featAuto, setFeatAuto] = useState(true);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Field validation errors
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirm?: string;
    code?: string;
  }>({});

  // Password reset state
  const [resetCode, setResetCode] = useState("");
  const [codePreview, setCodePreview] = useState<string | null>(null);

  // Sync if initialMode or initialPlan prop changes (e.g. from URL search params)
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Auto-cycle left feature preview
  useEffect(() => {
    if (!featAuto) return;
    const id = setInterval(() => {
      setActiveFeat((prev) => (prev + 1) % FEATS.length);
    }, 5500);
    return () => clearInterval(id);
  }, [featAuto]);

  // Pointer spotlight on left branding grid
  useEffect(() => {
    const el = brandPaneRef.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        el.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
        raf = 0;
      });
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Password strength calculation for registration
  const pwScore = (() => {
    let s = 0;
    if (password.length >= 6) s++;
    if (password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password)) s++;
    if (/\d/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return s;
  })();
  const pwColors = ["#ef4444", "#f59e0b", "#3b82f6", "#16a34a"];
  const pwLabels = ["Too weak", "Fair", "Good", "Strong"];

  const switchMode = (next: "login" | "register" | "forgot" | "reset") => {
    setMode(next);
    setErrors({});
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErr: typeof errors = {};
    if (!isEmailValid(email)) nextErr.email = "Please enter a valid email address.";
    if (password.length < 6) nextErr.password = "Password must be at least 6 characters.";
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
      showToast("Welcome back!", "success");
      if (onSuccess) onSuccess();
    } catch (err: any) {
      showToast(err.message || "Authentication failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErr: typeof errors = {};
    if (fullName.trim().length < 2) nextErr.name = "Enter your full name.";
    if (!isEmailValid(email)) nextErr.email = "Enter a valid email address.";
    if (password.length < 6) nextErr.password = "Minimum 6 characters required.";
    if (!agreedTerms) {
      showToast("Please agree to the Terms of Service & Privacy Policy.", "error");
      return;
    }
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    setLoading(true);
    try {
      await register(email.trim(), password, fullName.trim() || email.split("@")[0], whatsappNumber.trim());
      showToast("Account created successfully! Free trial active.", "success");
      if (onSuccess) onSuccess();
    } catch (err: any) {
      showToast(err.message || "Registration failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmailValid(email)) {
      setErrors({ email: "Please enter a valid account email." });
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const res = await apiFetch<{ ok: boolean; message: string; code?: string }>("/api/auth/forgot-password", {
        method: "POST",
        body: { email: email.trim() } as any,
      });

      showToast(res.message || "Reset verification code generated!", "success");
      if (res.code) {
        setCodePreview(res.code);
        setResetCode(res.code);
      }
      setMode("reset");
    } catch (err: any) {
      showToast(err.message || "Failed to request password reset", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErr: typeof errors = {};
    if (!resetCode.trim()) nextErr.code = "Please enter the 6-digit verification code.";
    if (password.length < 6) nextErr.password = "Password must be at least 6 characters.";
    if (password !== confirmPassword) nextErr.confirm = "Passwords do not match.";
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    setLoading(true);
    try {
      const res = await apiFetch<{ ok: boolean; message: string }>("/api/auth/reset-password", {
        method: "POST",
        body: {
          email: email.trim(),
          code: resetCode.trim(),
          new_password: password,
        } as any,
      });

      showToast(res.message || "Password reset successfully! Please sign in.", "success");
      setMode("login");
      setPassword("");
      setConfirmPassword("");
      setResetCode("");
      setCodePreview(null);
    } catch (err: any) {
      showToast(err.message || "Failed to reset password", "error");
    } finally {
      setLoading(false);
    }
  };

  const feat = FEATS[activeFeat];

  const headingCopy =
    mode === "login"
      ? {
          title: "Welcome back",
          sub: "Sign in to manage your WordPress sites, drip schedules, and RankMath scores.",
        }
      : mode === "register"
      ? {
          title: "Start your 3-article free trial",
          sub: "Create your workspace in seconds. No credit card or plugin required.",
        }
      : mode === "forgot"
      ? {
          title: "Reset your password",
          sub: "Enter your workspace email and we will generate a 6-digit verification code.",
        }
      : {
          title: "Set a new password",
          sub: `Enter the 6-digit verification code sent to ${email || "your email"}.`,
        };

  return (
    <div className="wp-auth-page">
      <div className="auth-shell">
        {/* ── LEFT SIDE: BRANDING & INTERACTIVE FEATURES ─────────────────── */}
        <aside className="brand-pane" ref={brandPaneRef} aria-label="WPAutoPoster features and highlights">
          <div className="bp-top flow" style={{ "--bd": ".02s" } as React.CSSProperties}>
            <Link className="logo-badge" href="/" aria-label="WPAutoPoster Home">
              <img src="/mainlogo.png" alt="WPAutoPoster" />
            </Link>
            <span className="status-chip">
              <span className="dot" />
              6 AI AGENTS LIVE
            </span>
          </div>

          <div className="bp-main">
            <div className="bp-eyebrow flow" style={{ "--bd": ".06s" } as React.CSSProperties}>
              <RedesignIcon name="spark" />
              <span>AUTONOMOUS WORDPRESS SEO</span>
            </div>
            <h1 className="flow" style={{ "--bd": ".10s" } as React.CSSProperties}>
              Publish Rank-Ready Articles <span className="hl">While You Sleep</span>
            </h1>
            <p className="bp-lead flow" style={{ "--bd": ".14s" } as React.CSSProperties}>
              Connect your WordPress REST API in 30 seconds. Turn keywords into fact-checked articles with
              compressed WebP images and RankMath 85+ scores.
            </p>

            <div
              className="feat-list flow"
              style={{ "--bd": ".18s" } as React.CSSProperties}
              role="tablist"
              aria-label="Platform capabilities"
            >
              {FEATS.map((item, idx) => (
                <button
                  key={item.name}
                  className={`feat-btn ${idx === activeFeat ? "on" : ""}`}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeFeat}
                  onClick={() => {
                    setFeatAuto(false);
                    setActiveFeat(idx);
                  }}
                >
                  <span className="feat-ic">
                    <RedesignIcon name={item.icon} />
                  </span>
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.sub}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="preview-box flow" style={{ "--bd": ".22s" } as React.CSSProperties} aria-live="polite">
              <div className="pv-head">
                <span>{feat.tel}</span>
                <span className="pv-pill">{feat.badge}</span>
              </div>
              <div key={feat.tel} className="pv-body anim">
                <div className="pv-title">{feat.title}</div>
                <p className="pv-desc">{feat.desc}</p>
                <div className="pv-metrics">
                  {feat.metrics.map(([k, v]) => (
                    <div key={k}>
                      <small>{k}</small>
                      <b>{v}</b>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bp-foot flow" style={{ "--bd": ".26s" } as React.CSSProperties}>
            <span>
              <RedesignIcon name="check" />3 Free Trial Articles
            </span>
            <span>
              <RedesignIcon name="check" />No Credit Card Required
            </span>
            <span>
              <RedesignIcon name="check" />Zero WordPress Plugin Needed
            </span>
          </div>
        </aside>

        {/* ── RIGHT SIDE: COMPACT LEFT-ALIGNED SIMPLE LOGIN / SIGNUP ─────── */}
        <main className="form-pane">
          <div className="fp-nav">
            <Link className="mob-logo" href="/" aria-label="WPAutoPoster Home">
              <img src="/mainlogo.png" alt="WPAutoPoster" />
            </Link>
            <Link className="back-link" href="/">
              <RedesignIcon name="arrow" />
              <span>Back to Home</span>
            </Link>
            <span className="help-tag">
              Need help? <Link href="/contact">Live Support</Link>
            </span>
          </div>

          <div className="auth-wrap flow" style={{ "--bd": ".08s" } as React.CSSProperties}>
            <div className="mode-tabs" role="tablist" aria-label="Account mode">
              <button
                className={`mode-tab ${mode === "login" || mode === "forgot" || mode === "reset" ? "on" : ""}`}
                type="button"
                role="tab"
                aria-selected={mode === "login" || mode === "forgot" || mode === "reset"}
                onClick={() => switchMode("login")}
              >
                Sign In
              </button>
              <button
                className={`mode-tab ${mode === "register" ? "on" : ""}`}
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                onClick={() => switchMode("register")}
              >
                Create Account
              </button>
            </div>

            <div className="auth-head">
              <h2 key={`title-${mode}`} className="text-swap">
                {headingCopy.title}
              </h2>
              <p key={`sub-${mode}`} className="text-swap">
                {headingCopy.sub}
              </p>
            </div>

            {/* ── SIGN IN FORM (Simple Email & Password Only — No Google OAuth) ── */}
            {mode === "login" && (
              <form className="form-pane-view" onSubmit={handleLogin} noValidate>
                <div className="fld">
                  <label htmlFor="siEmail">Work or Blog Email</label>
                  <div className="inp-wrap">
                    <span className="inp-ic">
                      <RedesignIcon name="mail" />
                    </span>
                    <input
                      id="siEmail"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      className={errors.email ? "err" : ""}
                      placeholder="you@yourdomain.com"
                    />
                  </div>
                  {errors.email && <span className="fld-hint err">{errors.email}</span>}
                </div>

                <div className="fld">
                  <div className="fld-top">
                    <label htmlFor="siPass">Password</label>
                    <button
                      className="link-btn"
                      type="button"
                      onClick={() => switchMode("forgot")}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="inp-wrap">
                    <span className="inp-ic">
                      <RedesignIcon name="lock" />
                    </span>
                    <input
                      id="siPass"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      className={errors.password ? "err" : ""}
                      placeholder="Enter your password"
                    />
                    <button
                      className="eye-btn"
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      <RedesignIcon name={showPassword ? "eyeOff" : "eye"} />
                    </button>
                  </div>
                  {errors.password && <span className="fld-hint err">{errors.password}</span>}
                </div>

                <div className="chk-row">
                  <label className="chk">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Keep me signed in for 30 days</span>
                  </label>
                </div>

                <button className="submit-btn" type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner" />
                      <span>Signing in…</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In to Dashboard</span>
                      <RedesignIcon name="arrow" />
                    </>
                  )}
                </button>

                <div className="switch-foot">
                  New to WPAutoPoster?{" "}
                  <button
                    className="link-btn"
                    type="button"
                    onClick={() => switchMode("register")}
                  >
                    Create a free account
                  </button>
                </div>
              </form>
            )}

            {/* ── SIGN UP FORM ───────────────────────────────────────────── */}
            {mode === "register" && (
              <form className="form-pane-view" onSubmit={handleRegister} noValidate>
                <div className="fld-row">
                  <div className="fld">
                    <label htmlFor="suName">Full Name</label>
                    <div className="inp-wrap">
                      <span className="inp-ic">
                        <RedesignIcon name="user" />
                      </span>
                      <input
                        id="suName"
                        type="text"
                        autoComplete="name"
                        required
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        className={errors.name ? "err" : ""}
                        placeholder="Alex Morgan"
                      />
                    </div>
                    {errors.name && <span className="fld-hint err">{errors.name}</span>}
                  </div>

                  <div className="fld">
                    <label htmlFor="suEmail">Work or Blog Email</label>
                    <div className="inp-wrap">
                      <span className="inp-ic">
                        <RedesignIcon name="mail" />
                      </span>
                      <input
                        id="suEmail"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        className={errors.email ? "err" : ""}
                        placeholder="alex@yourblog.com"
                      />
                    </div>
                    {errors.email && <span className="fld-hint err">{errors.email}</span>}
                  </div>
                </div>

                <div className="fld">
                  <label htmlFor="suWhatsapp">
                    WhatsApp Number <small>(optional · priority support)</small>
                  </label>
                  <div className="inp-wrap">
                    <span className="inp-ic">
                      <RedesignIcon name="phone" />
                    </span>
                    <input
                      id="suWhatsapp"
                      type="tel"
                      autoComplete="tel"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>

                <div className="fld">
                  <label htmlFor="suPass">Create Password</label>
                  <div className="inp-wrap">
                    <span className="inp-ic">
                      <RedesignIcon name="lock" />
                    </span>
                    <input
                      id="suPass"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      className={errors.password ? "err" : ""}
                      placeholder="Min. 6 characters"
                    />
                    <button
                      className="eye-btn"
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      <RedesignIcon name={showPassword ? "eyeOff" : "eye"} />
                    </button>
                  </div>
                  <div className="pw-meter">
                    {[0, 1, 2, 3].map((i) => (
                      <i
                        key={i}
                        style={{
                          background: i < pwScore ? pwColors[Math.max(0, pwScore - 1)] : undefined,
                        }}
                      />
                    ))}
                  </div>
                  <div className="pw-lbl">
                    <span style={{ color: errors.password ? "#dc2626" : undefined }}>
                      {errors.password || "Use 8+ chars with numbers & symbols"}
                    </span>
                    {password.length > 0 && (
                      <span
                        style={{
                          color: pwColors[Math.max(0, pwScore - 1)],
                          fontWeight: 700,
                        }}
                      >
                        {pwLabels[Math.max(0, pwScore - 1)]}
                      </span>
                    )}
                  </div>
                </div>

                <div className="chk-row">
                  <label className="chk">
                    <input
                      type="checkbox"
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                    />
                    <span>
                      I agree to the{" "}
                      <Link href="/terms" style={{ color: "var(--blue)", fontWeight: 600 }}>
                        Terms of Service
                      </Link>{" "}
                      &amp;{" "}
                      <Link href="/privacy" style={{ color: "var(--blue)", fontWeight: 600 }}>
                        Privacy Policy
                      </Link>
                    </span>
                  </label>
                </div>

                <button className="submit-btn" type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner" />
                      <span>Creating workspace…</span>
                    </>
                  ) : (
                    <>
                      <span>Start Free Trial (3 Posts Free)</span>
                      <RedesignIcon name="arrow" />
                    </>
                  )}
                </button>

                <div className="switch-foot">
                  Already have an account?{" "}
                  <button
                    className="link-btn"
                    type="button"
                    onClick={() => switchMode("login")}
                  >
                    Sign in instead
                  </button>
                </div>
              </form>
            )}

            {/* ── FORGOT PASSWORD FORM ───────────────────────────────────── */}
            {mode === "forgot" && (
              <form className="form-pane-view" onSubmit={handleForgotPassword} noValidate>
                <div className="fld">
                  <label htmlFor="rsEmail">Account Email</label>
                  <div className="inp-wrap">
                    <span className="inp-ic">
                      <RedesignIcon name="mail" />
                    </span>
                    <input
                      id="rsEmail"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      className={errors.email ? "err" : ""}
                      placeholder="you@yourdomain.com"
                    />
                  </div>
                  <span className={`fld-hint ${errors.email ? "err" : ""}`}>
                    {errors.email || "We will send a 6-digit password reset verification code."}
                  </span>
                </div>

                <button className="submit-btn" type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner" />
                      <span>Generating code…</span>
                    </>
                  ) : (
                    <>
                      <span>Send Verification Code</span>
                      <RedesignIcon name="arrow" />
                    </>
                  )}
                </button>

                <div className="switch-foot">
                  Remembered your password?{" "}
                  <button
                    className="link-btn"
                    type="button"
                    onClick={() => switchMode("login")}
                  >
                    Back to Sign In
                  </button>
                </div>
              </form>
            )}

            {/* ── RESET PASSWORD WITH CODE FORM ──────────────────────────── */}
            {mode === "reset" && (
              <form className="form-pane-view" onSubmit={handleResetPassword} noValidate>
                {codePreview && (
                  <div className="code-preview-box">
                    <span>Verification Code:</span>
                    <strong>{codePreview}</strong>
                  </div>
                )}

                <div className="fld">
                  <label htmlFor="rsCode">6-Digit Verification Code</label>
                  <div className="inp-wrap">
                    <span className="inp-ic">
                      <RedesignIcon name="check" />
                    </span>
                    <input
                      id="rsCode"
                      type="text"
                      maxLength={6}
                      required
                      value={resetCode}
                      onChange={(e) => {
                        setResetCode(e.target.value);
                        if (errors.code) setErrors((prev) => ({ ...prev, code: undefined }));
                      }}
                      className={errors.code ? "err" : ""}
                      placeholder="123456"
                      style={{ fontFamily: '"JetBrains Mono", monospace', letterSpacing: "0.18em", fontWeight: 700 }}
                    />
                  </div>
                  {errors.code && <span className="fld-hint err">{errors.code}</span>}
                </div>

                <div className="fld">
                  <label htmlFor="rsNewPass">New Password</label>
                  <div className="inp-wrap">
                    <span className="inp-ic">
                      <RedesignIcon name="lock" />
                    </span>
                    <input
                      id="rsNewPass"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      className={errors.password ? "err" : ""}
                      placeholder="Min. 6 characters"
                    />
                    <button
                      className="eye-btn"
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      <RedesignIcon name={showPassword ? "eyeOff" : "eye"} />
                    </button>
                  </div>
                  {errors.password && <span className="fld-hint err">{errors.password}</span>}
                </div>

                <div className="fld">
                  <label htmlFor="rsConfirmPass">Confirm New Password</label>
                  <div className="inp-wrap">
                    <span className="inp-ic">
                      <RedesignIcon name="lock" />
                    </span>
                    <input
                      id="rsConfirmPass"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errors.confirm) setErrors((prev) => ({ ...prev, confirm: undefined }));
                      }}
                      className={errors.confirm ? "err" : ""}
                      placeholder="Repeat new password"
                    />
                    <button
                      className="eye-btn"
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      <RedesignIcon name={showConfirmPassword ? "eyeOff" : "eye"} />
                    </button>
                  </div>
                  {errors.confirm && <span className="fld-hint err">{errors.confirm}</span>}
                </div>

                <button className="submit-btn" type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner" />
                      <span>Updating password…</span>
                    </>
                  ) : (
                    <>
                      <span>Update Password &amp; Sign In</span>
                      <RedesignIcon name="arrow" />
                    </>
                  )}
                </button>

                <div className="switch-foot">
                  <button
                    className="link-btn"
                    type="button"
                    onClick={() => switchMode("login")}
                  >
                    ← Back to Sign In
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
