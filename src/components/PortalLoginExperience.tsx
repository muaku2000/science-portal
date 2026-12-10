"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock } from "lucide-react";
import { BinaryHandCanvas } from "@/components/BinaryHandCanvas";

/**
 * Monochrome terminal sign-in experience powered by the live BinaryHandCanvas
 * theme animation (replacing the old welcome.mp4 -> warp.mp4 login video).
 */
export function PortalLoginExperience() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
    <section
      className="hero-section"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        borderBottom: "none",
        padding: "2.5rem 0",
      }}
    >
      <div className="container">
        <div style={{ marginBottom: "2rem" }}>
          <Link
            href="/"
            className="nav-admin-link"
            style={{ display: "inline-flex" }}
          >
            <ArrowLeft size={13} />
            <span>Back to Portal</span>
          </Link>
        </div>

        <div className="hero-grid" style={{ alignItems: "center" }}>
          <div className="panel" style={{ padding: "2.25rem" }}>
            <div className="hero-top-rule" aria-hidden="true" />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.55rem",
                marginBottom: "0.85rem",
              }}
            >
              <Lock size={14} color="var(--ink-secondary)" />
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                Restricted Portal
              </span>
            </div>

            <h1
              style={{
                fontSize: "clamp(1.75rem, 3vw, 2.35rem)",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                marginBottom: "0.75rem",
              }}
            >
              PORTAL SIGN IN<span className="cursor-blink">_</span>
            </h1>

            <p
              style={{
                fontSize: "0.88rem",
                color: "var(--ink-secondary)",
                marginBottom: "1.75rem",
              }}
            >
              Authenticate to review analytical service orders, update
              fulfillment status, and publish open-access scientific reports.
            </p>

            {error && <div className="notice-banner notice-error">{error}</div>}

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label" htmlFor="admin-email">
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  className="form-input"
                  placeholder="admin@researchlab.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="admin-password">
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    className="form-input"
                    style={{ paddingRight: "2.75rem" }}
                    placeholder="Enter admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    style={{
                      position: "absolute",
                      right: "0.65rem",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "transparent",
                      border: "none",
                      color: "var(--ink-secondary)",
                      cursor: "pointer",
                      padding: "0.25rem",
                      display: "inline-flex",
                      alignItems: "center",
                    }}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button
                id="admin-login-submit"
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ width: "100%", marginTop: "0.25rem" }}
              >
                <span>
                  {loading ? "Authenticating..." : "Sign In to Console"}
                </span>
                <ArrowRight size={15} />
              </button>
            </form>

            <div
              className="notice-banner"
              style={{
                marginTop: "1.5rem",
                marginBottom: 0,
                fontSize: "0.78rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.65rem",
              }}
            >
              <div>
                <strong style={{ color: "var(--ink-primary)" }}>
                  Starter Defaults:
                </strong>{" "}
                <code className="mono">admin@researchlab.org</code> /{" "}
                <code className="mono">research-admin-2026</code>
              </div>
              <div>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="btn btn-secondary btn-sm"
                >
                  Fill Demo Credentials
                </button>
              </div>
            </div>
          </div>

          <BinaryHandCanvas />
        </div>
      </div>
    </section>
  );
}
