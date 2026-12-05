"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import styles from "./PortalLoginExperience.module.css";

type Stage = "welcome" | "warp" | "login";

export function PortalLoginExperience({
  initialStage = "welcome",
}: {
  initialStage?: Stage;
}) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>(initialStage);
  const [shouldPreloadWarp, setShouldPreloadWarp] = useState(false);
  const [portalBloom, setPortalBloom] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const welcomeVideoRef = useRef<HTMLVideoElement | null>(null);
  const warpVideoRef = useRef<HTMLVideoElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  // Defer preloading warp.mp4 slightly so initial LCP (welcome poster + video) gets priority
  useEffect(() => {
    if (stage !== "welcome") return;
    const timer = window.setTimeout(() => {
      setShouldPreloadWarp(true);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const finishWarp = useCallback(() => {
    setStage("login");
    setPortalBloom(false);
  }, []);

  const triggerWarp = useCallback(() => {
    if (stage !== "welcome") return;

    // Respect reduced-motion preference if enabled by the OS
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setStage("login");
      return;
    }

    setPortalBloom(false);
    setShouldPreloadWarp(true);
    setStage("warp");

    const warpEl = warpVideoRef.current;
    if (warpEl) {
      if (!warpEl.getAttribute("src")) {
        warpEl.src = "/videos/warp.mp4";
      }
      warpEl.currentTime = 0;
      const playPromise = warpEl.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          finishWarp();
        });
      }
    }
  }, [stage, finishWarp]);

  // Safety fallback so warp always completes to login even if media playback stalls
  useEffect(() => {
    if (stage !== "warp") return;

    const fallbackTimer = window.setTimeout(() => {
      finishWarp();
    }, 2200);

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        finishWarp();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [stage, finishWarp]);

  // Focus email field smoothly when arriving on the login stage
  useEffect(() => {
    if (stage === "login") {
      const t = window.setTimeout(() => {
        emailInputRef.current?.focus({ preventScroll: true });
      }, 120);
      return () => window.clearTimeout(t);
    }
  }, [stage]);

  function handleReplayIntro() {
    setError(null);
    setPortalBloom(false);
    setStage("welcome");
    requestAnimationFrame(() => {
      if (welcomeVideoRef.current) {
        welcomeVideoRef.current.currentTime = 0;
        welcomeVideoRef.current.play().catch(() => {});
      }
    });
  }

  function handleFillDemo() {
    setEmail("admin@researchlab.org");
    setPassword("research-admin-2026");
    setError(null);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className={styles.stageRoot}>
      {/* Pre-mounted warp.mp4 overlay for zero-latency playback on 1st click */}
      <div
        className={styles.warpOverlay}
        aria-hidden={stage !== "warp"}
        style={
          stage === "warp"
            ? undefined
            : {
                visibility: "hidden",
                opacity: 0,
                pointerEvents: "none",
              }
        }
      >
        <video
          ref={warpVideoRef}
          src={shouldPreloadWarp ? "/videos/warp.mp4" : undefined}
          poster="/videos/warp-poster.webp"
          preload={shouldPreloadWarp ? "auto" : "none"}
          muted
          playsInline
          width={800}
          height={600}
          aria-hidden="true"
          tabIndex={-1}
          className={styles.warpVideo}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (
              stage === "warp" &&
              v.duration > 0 &&
              v.duration - v.currentTime <= 0.34 &&
              !portalBloom
            ) {
              setPortalBloom(true);
            }
          }}
          onEnded={() => {
            if (stage === "warp") {
              finishWarp();
            }
          }}
        />
        <div
          className={`${styles.warpPortalBloom} ${
            portalBloom ? styles.warpPortalBloomActive : ""
          }`}
        />
        {stage === "warp" && (
          <button
            id="skip-warp-btn"
            type="button"
            className={styles.skipWarpBtn}
            onClick={finishWarp}
          >
            Skip animation
          </button>
        )}
      </div>

      {stage === "welcome" && (
        <div
          id="welcome-stage-trigger"
          className={styles.welcomeCanvas}
          onClick={triggerWarp}
        >
          <h1 className={styles.srOnly}>
            Welcome to Vance Research Lab — Science Portal Sign In
          </h1>

          <div
            className={styles.welcomeTopNav}
            onClick={(e) => e.stopPropagation()}
          >
            <Link
              href="/"
              id="welcome-back-home"
              className={styles.subtleBackLink}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Portal Overview</span>
            </Link>
          </div>

          <div className={styles.welcomeFrameWrap}>
            <video
              ref={welcomeVideoRef}
              src="/videos/welcome.mp4"
              poster="/videos/welcome-poster.webp"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              width={800}
              height={600}
              aria-hidden="true"
              tabIndex={-1}
              className={styles.welcomeVideo}
              onCanPlay={() => setShouldPreloadWarp(true)}
            />
            <span className={styles.welcomeBrandPatch} aria-hidden="true">
              Science Portal
            </span>
          </div>

          <div className={styles.enterPromptWrap}>
            <button
              id="welcome-enter-btn"
              type="button"
              className={styles.enterPromptBtn}
              onClick={(e) => {
                e.stopPropagation();
                triggerWarp();
              }}
            >
              <span>Click anywhere to enter portal</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {stage === "warp" && (
        <h1 className={styles.srOnly}>Entering Science Portal Sign In</h1>
      )}

      {stage === "login" && (
        <div className={styles.windowBezel}>
          <div className={styles.windowSurface}>
            <div className={styles.windowHeader}>
              <Link
                href="/"
                id="login-brand-home"
                className={styles.windowBrandGroup}
              >
                <span className={styles.windowBrandPrimary}>
                  Science Portal
                </span>
                <span className={styles.windowBrandDivider} aria-hidden="true">
                  /
                </span>
                <span className={styles.windowBrandSecondary}>
                  Vance Research Lab
                </span>
              </Link>

              <div className={styles.windowHeaderActions}>
                <button
                  id="replay-welcome-btn"
                  type="button"
                  className={styles.headerGhostBtn}
                  onClick={handleReplayIntro}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Replay Intro</span>
                </button>
                <Link
                  href="/"
                  id="login-return-home"
                  className={styles.headerGhostBtn}
                >
                  <ArrowLeft size={13} aria-hidden="true" />
                  <span>Overview</span>
                </Link>
              </div>
            </div>

            <div className={styles.windowBody}>
              <section
                className={styles.auraPane}
                aria-label="Science Portal overview"
              >
                <div className={styles.auraOrbCluster} aria-hidden="true">
                  <div className={styles.auraLobeAmber} />
                  <div className={styles.auraLobeViolet} />
                  <div className={styles.auraLobeSky} />
                </div>

                <div className={styles.auraContentTop}>
                  <span className={styles.auraEyebrow}>
                    Open Science &amp; Orders Console
                  </span>
                  <h2 className={styles.auraHeading}>
                    Welcome to the Science Portal.
                  </h2>
                  <p className={styles.auraLead}>
                    Review incoming analytical commissions, update laboratory
                    fulfillment status, and publish reproducible open-access
                    research reports.
                  </p>
                </div>

                <div className={styles.auraFooterMeta}>
                  <span>DOI Archive Publishing</span>
                  <span>Stripe Order Tracking</span>
                </div>
              </section>

              <section className={styles.formPane}>
                <h1 className={styles.formHeading}>Portal Sign In</h1>
                <p className={styles.formSubheading}>
                  Authenticate with your research lab credentials to access the
                  orders and publication console.
                </p>

                {error && (
                  <div className={styles.errorBanner} role="alert">
                    {error}
                  </div>
                )}

                <form onSubmit={handleLogin}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="admin-email" className={styles.fieldLabel}>
                      Laboratory Email
                    </label>
                    <input
                      ref={emailInputRef}
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      required
                      className={styles.textInput}
                      placeholder="admin@researchlab.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className={styles.fieldGroup}>
                    <label
                      htmlFor="admin-password"
                      className={styles.fieldLabel}
                    >
                      Password
                    </label>
                    <div className={styles.passwordInputWrap}>
                      <input
                        id="admin-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        className={`${styles.textInput} ${styles.passwordField}`}
                        placeholder="Enter portal password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        id="toggle-password-visibility"
                        type="button"
                        className={styles.togglePwBtn}
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <button
                    id="admin-login-submit"
                    type="submit"
                    disabled={loading}
                    className={styles.submitBtn}
                  >
                    <span>
                      {loading ? "Signing in..." : "Sign In to Science Portal"}
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </form>

                <div className={styles.demoHelperBox}>
                  <div className={styles.demoHelperText}>
                    <div>
                      <strong>Starter Access:</strong>{" "}
                      <code className={styles.demoCode}>
                        admin@researchlab.org
                      </code>
                    </div>
                    <div>
                      Password:{" "}
                      <code className={styles.demoCode}>
                        research-admin-2026
                      </code>
                    </div>
                  </div>
                  <button
                    id="fill-demo-credentials-btn"
                    type="button"
                    className={styles.demoFillBtn}
                    onClick={handleFillDemo}
                  >
                    Fill Demo
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
