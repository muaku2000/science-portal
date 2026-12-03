"use client";

import { useState } from "react";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { ServiceOffering } from "@/lib/types";

function formatUsd(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function OrderForm({
  offerings,
  initialServiceId,
  stripeEnabled,
  cancelled,
}: {
  offerings: ServiceOffering[];
  initialServiceId?: string;
  stripeEnabled: boolean;
  cancelled?: boolean;
}) {
  const defaultId =
    offerings.find((o) => o.id === initialServiceId)?.id || offerings[0].id;

  const [serviceId, setServiceId] = useState(defaultId);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = offerings.find((o) => o.id === serviceId) || offerings[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          customerName,
          customerEmail,
          organization,
          notes,
        }),
      });

      const data = (await res.json()) as {
        checkoutUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.checkoutUrl) {
        setError(data.error || "Unable to start checkout.");
        setSubmitting(false);
        return;
      }

      window.location.href = data.checkoutUrl;
    } catch {
      setError("Network error while creating your order. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="checkout-grid">
      <form className="panel" onSubmit={handleSubmit}>
        {cancelled && (
          <div className="notice-banner">
            Checkout was cancelled. You can review your details and try again
            anytime.
          </div>
        )}

        {!stripeEnabled && (
          <div className="notice-banner">
            <strong>Demo Payment Mode Active:</strong> Add{" "}
            <code className="mono">STRIPE_SECRET_KEY</code> in your environment
            variables to switch to live Stripe Checkout. Submitting now creates
            a real test order in the Admin Dashboard.
          </div>
        )}

        {error && <div className="notice-banner notice-error">{error}</div>}

        <div className="form-group">
          <label className="form-label">1. Select Service or Offering</label>
          <div role="radiogroup" aria-label="Select service">
            {offerings.map((item) => {
              const isSelected = item.id === serviceId;
              return (
                <div
                  key={item.id}
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={0}
                  onClick={() => setServiceId(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setServiceId(item.id);
                    }
                  }}
                  className={`service-option ${isSelected ? "selected" : ""}`}
                >
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "0.95rem",
                        color: "var(--ink-primary)",
                      }}
                    >
                      {item.name}
                    </div>
                    <div
                      style={{
                        fontSize: "0.84rem",
                        color: "var(--ink-secondary)",
                        marginTop: "0.2rem",
                      }}
                    >
                      {item.tagline}
                    </div>
                  </div>
                  <div
                    className="mono"
                    style={{
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                      color: "var(--ink-primary)",
                    }}
                  >
                    {formatUsd(item.priceCents)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="customer-name">
            2. Full Name *
          </label>
          <input
            id="customer-name"
            type="text"
            required
            className="form-input"
            placeholder="Dr. Alex Rivera"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="customer-email">
            3. Email Address *
          </label>
          <input
            id="customer-email"
            type="email"
            required
            className="form-input"
            placeholder="alex@university.edu"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="customer-org">
            4. Institution / Organization (Optional)
          </label>
          <input
            id="customer-org"
            type="text"
            className="form-input"
            placeholder="Department of Chemistry"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="order-notes">
            5. Sample Details or Project Notes (Optional)
          </label>
          <textarea
            id="order-notes"
            className="form-textarea"
            placeholder="Describe your dataset, sample count, or preferred consultation dates..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <button
          id="submit-order-btn"
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
          style={{ width: "100%" }}
        >
          <span>
            {submitting
              ? "Preparing Checkout..."
              : stripeEnabled
              ? `Proceed to Stripe Payment (${formatUsd(selected.priceCents)})`
              : `Complete Demo Order (${formatUsd(selected.priceCents)})`}
          </span>
          <ArrowRight size={16} />
        </button>
      </form>

      <aside className="panel">
        <span className="eyebrow" style={{ marginBottom: "0.5rem" }}>
          Order Summary
        </span>
        <h2 style={{ fontSize: "1.4rem", marginBottom: "0.5rem" }}>
          {selected.name}
        </h2>
        <p
          style={{
            fontSize: "0.92rem",
            color: "var(--ink-secondary)",
            marginBottom: "1.25rem",
          }}
        >
          {selected.description}
        </p>

        <div
          style={{
            borderTop: "1px solid var(--border-subtle)",
            borderBottom: "1px solid var(--border-subtle)",
            padding: "1rem 0",
            marginBottom: "1.25rem",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "0.45rem",
              fontSize: "0.88rem",
            }}
          >
            <span style={{ color: "var(--ink-secondary)" }}>Turnaround</span>
            <span className="mono">{selected.turnaround}</span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "1.05rem",
              fontWeight: 600,
            }}
          >
            <span>Total Due</span>
            <span className="mono">{formatUsd(selected.priceCents)} USD</span>
          </div>
        </div>

        <div style={{ marginBottom: "1.25rem" }}>
          <div
            className="mono"
            style={{
              fontSize: "0.72rem",
              textTransform: "uppercase",
              color: "var(--ink-tertiary)",
              marginBottom: "0.6rem",
            }}
          >
            Included Deliverables
          </div>
          <ul className="deliverables-list" style={{ marginBottom: 0 }}>
            {selected.deliverables.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
            fontSize: "0.82rem",
            color: "var(--ink-tertiary)",
            paddingTop: "0.85rem",
            borderTop: "1px solid var(--border-subtle)",
          }}
        >
          <ShieldCheck size={16} color="var(--accent-primary)" />
          <span>
            Encrypted checkout powered by Stripe. Card details never touch this
            server.
          </span>
        </div>
      </aside>
    </div>
  );
}
