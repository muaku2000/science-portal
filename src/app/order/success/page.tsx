import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { getOrderById } from "@/lib/store";

export const dynamic = "force-dynamic";

function formatUsd(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; demo?: string }>;
}) {
  const params = await searchParams;
  const order = params.orderId ? await getOrderById(params.orderId) : undefined;

  return (
    <div className="reading-container" style={{ padding: "4rem 1.5rem" }}>
      <div className="panel" style={{ padding: "2.5rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            color: "var(--status-paid-ink)",
            marginBottom: "1rem",
          }}
        >
          <CheckCircle2 size={28} />
          <span className="eyebrow" style={{ marginBottom: 0 }}>
            Order Confirmed
          </span>
        </div>

        <h1 style={{ fontSize: "2.1rem", marginBottom: "0.75rem" }}>
          Thank you for your order.
        </h1>
        <p style={{ color: "var(--ink-secondary)", marginBottom: "2rem" }}>
          Your order has been recorded and is now visible in the lab&apos;s
          admin dashboard.
          {params.demo === "1" &&
            " (Processed in local Demo Payment Mode — no real card was charged.)"}
        </p>

        {order && (
          <div
            style={{
              background: "var(--bg-canvas)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-sm)",
              padding: "1.25rem 1.5rem",
              marginBottom: "2rem",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "140px 1fr",
                rowGap: "0.65rem",
                fontSize: "0.92rem",
              }}
            >
              <span style={{ color: "var(--ink-tertiary)" }}>Order ID</span>
              <span className="mono" style={{ fontWeight: 600 }}>
                {order.id}
              </span>

              <span style={{ color: "var(--ink-tertiary)" }}>Service</span>
              <span>{order.serviceName}</span>

              <span style={{ color: "var(--ink-tertiary)" }}>Customer</span>
              <span>
                {order.customerName} ({order.customerEmail})
              </span>

              <span style={{ color: "var(--ink-tertiary)" }}>Amount</span>
              <span className="mono">{formatUsd(order.amountCents)} USD</span>

              <span style={{ color: "var(--ink-tertiary)" }}>Status</span>
              <span>
                <span className={`badge badge-${order.status}`}>
                  {order.status}
                </span>
              </span>
            </div>
          </div>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
          <Link href="/reports" className="btn btn-primary">
            <span>Browse Scientific Reports</span>
            <ArrowRight size={15} />
          </Link>
          <Link href="/admin" className="btn btn-secondary">
            <span>View in Admin Orders</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
