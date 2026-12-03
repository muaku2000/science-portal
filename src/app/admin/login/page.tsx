"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
    <div
      className="container"
      style={{
        maxWidth: "460px",
        padding: "4.5rem 1.5rem",
      }}
    >
      <div className="panel" style={{ padding: "2.25rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.55rem",
            color: "var(--accent-primary)",
            marginBottom: "0.75rem",
          }}
        >
          <Lock size={18} />
          <span className="eyebrow" style={{ marginBottom: 0 }}>
            Restricted Portal
          </span>
        </div>

        <h1 style={{ fontSize: "1.85rem", marginBottom: "0.5rem" }}>
          Admin Sign In
        </h1>
        <p
          style={{
            fontSize: "0.9rem",
            color: "var(--ink-secondary)",
            marginBottom: "1.5rem",
          }}
        >
          Log in to review received customer orders, update fulfillment status,
          and publish new scientific reports.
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
            <input
              id="admin-password"
              type="password"
              required
              className="form-input"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            id="admin-login-submit"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%" }}
          >
            {loading ? "Signing in..." : "Sign In to Orders Dashboard"}
          </button>
        </form>

        <div
          className="notice-banner"
          style={{ marginTop: "1.5rem", marginBottom: 0, fontSize: "0.8rem" }}
        >
          <strong>Local Starter Defaults:</strong>{" "}
          <code className="mono">admin@researchlab.org</code> /{" "}
          <code className="mono">research-admin-2026</code>. Override via{" "}
          <code className="mono">ADMIN_EMAIL</code> and{" "}
          <code className="mono">ADMIN_PASSWORD</code> in AWS Amplify.
        </div>
      </div>
    </div>
  );
}
