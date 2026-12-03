"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, Plus, CheckCircle2, ExternalLink } from "lucide-react";
import { Order, OrderStatus, ScientificReport } from "@/lib/types";

function formatUsd(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function AdminDashboard({
  adminEmail,
  initialOrders,
  initialReports,
}: {
  adminEmail: string;
  initialOrders: Order[];
  initialReports: ScientificReport[];
}) {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [reports, setReports] = useState<ScientificReport[]>(initialReports);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<"orders" | "publish">("orders");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Publish report form state
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState("Analytical Chemistry");
  const [authors, setAuthors] = useState("Dr. Elena Vance");
  const [abstract, setAbstract] = useState("");
  const [methodology, setMethodology] = useState("");
  const [conclusions, setConclusions] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishMsg, setPublishMsg] = useState<string | null>(null);

  const totalRevenueCents = orders
    .filter((o) => o.status === "paid" || o.status === "fulfilled")
    .reduce((sum, o) => sum + o.amountCents, 0);

  const paidCount = orders.filter((o) => o.status === "paid").length;
  const fulfilledCount = orders.filter((o) => o.status === "fulfilled").length;

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order: Order };
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? data.order : o))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function handlePublishReport(e: React.FormEvent) {
    e.preventDefault();
    setPublishing(true);
    setPublishMsg(null);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle,
          category,
          authors: authors
            .split(",")
            .map((a) => a.trim())
            .filter(Boolean),
          abstract,
          methodology,
          conclusions,
          pdfUrl: pdfUrl || undefined,
        }),
      });
      const data = (await res.json()) as {
        report?: ScientificReport;
        error?: string;
      };
      if (res.ok && data.report) {
        setReports((prev) => [data.report as ScientificReport, ...prev]);
        setTitle("");
        setSubtitle("");
        setAbstract("");
        setMethodology("");
        setConclusions("");
        setPdfUrl("");
        setPublishMsg(
          `Published "${data.report.title}" — now live for everyone in Scientific Reports.`
        );
      } else {
        setPublishMsg(data.error || "Failed to publish report.");
      }
    } finally {
      setPublishing(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="container" style={{ paddingBottom: "4.5rem" }}>
      <header
        className="page-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <span className="eyebrow">Admin Console · {adminEmail}</span>
          <h1 className="page-title">Orders &amp; Publications</h1>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            type="button"
            id="tab-orders"
            className={`btn btn-sm ${
              activeTab === "orders" ? "btn-primary" : "btn-secondary"
            }`}
            onClick={() => setActiveTab("orders")}
          >
            Received Orders ({orders.length})
          </button>
          <button
            type="button"
            id="tab-publish"
            className={`btn btn-sm ${
              activeTab === "publish" ? "btn-primary" : "btn-secondary"
            }`}
            onClick={() => setActiveTab("publish")}
          >
            <Plus size={15} />
            <span>Publish Report ({reports.length})</span>
          </button>
          <button
            type="button"
            id="admin-logout-btn"
            className="btn btn-secondary btn-sm"
            onClick={handleLogout}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Confirmed Revenue</div>
          <div className="stat-value">{formatUsd(totalRevenueCents)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{orders.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Paid (To Fulfill)</div>
          <div className="stat-value">{paidCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Fulfilled</div>
          <div className="stat-value">{fulfilledCount}</div>
        </div>
      </div>

      {activeTab === "orders" ? (
        <section>
          <div className="filter-bar">
            <div className="filter-pills">
              {["all", "paid", "pending", "fulfilled", "cancelled"].map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-btn ${
                      statusFilter === st ? "active" : ""
                    }`}
                    onClick={() => setStatusFilter(st)}
                    style={{ textTransform: "capitalize" }}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Service &amp; Notes</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Update</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      style={{
                        textAlign: "center",
                        padding: "2rem",
                        color: "var(--ink-tertiary)",
                      }}
                    >
                      No orders found for this filter.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="mono" style={{ fontWeight: 600 }}>
                        {order.id}
                        <div
                          style={{
                            fontSize: "0.7rem",
                            color: "var(--ink-tertiary)",
                            fontWeight: 400,
                          }}
                        >
                          {order.paymentMode}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>
                          {order.customerName}
                        </div>
                        <div
                          style={{
                            fontSize: "0.82rem",
                            color: "var(--ink-secondary)",
                          }}
                        >
                          {order.customerEmail}
                        </div>
                        {order.organization && (
                          <div
                            style={{
                              fontSize: "0.78rem",
                              color: "var(--ink-tertiary)",
                            }}
                          >
                            {order.organization}
                          </div>
                        )}
                      </td>
                      <td style={{ maxWidth: "280px" }}>
                        <div style={{ fontWeight: 500 }}>
                          {order.serviceName}
                        </div>
                        {order.notes && (
                          <div
                            style={{
                              fontSize: "0.82rem",
                              color: "var(--ink-secondary)",
                              marginTop: "0.25rem",
                            }}
                          >
                            {order.notes}
                          </div>
                        )}
                      </td>
                      <td className="mono" style={{ fontWeight: 600 }}>
                        {formatUsd(order.amountCents)}
                      </td>
                      <td
                        className="mono"
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--ink-tertiary)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {order.createdAt.slice(0, 10)}
                      </td>
                      <td>
                        <span className={`badge badge-${order.status}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <select
                          aria-label={`Change status for ${order.id}`}
                          className="form-select"
                          style={{
                            padding: "0.35rem 0.55rem",
                            fontSize: "0.82rem",
                            minWidth: "115px",
                          }}
                          disabled={updatingId === order.id}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                        >
                          <option value="pending">pending</option>
                          <option value="paid">paid</option>
                          <option value="fulfilled">fulfilled</option>
                          <option value="cancelled">cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="checkout-grid">
          <form className="panel" onSubmit={handlePublishReport}>
            <h2 style={{ fontSize: "1.45rem", marginBottom: "0.4rem" }}>
              Publish New Scientific Report
            </h2>
            <p
              style={{
                fontSize: "0.88rem",
                color: "var(--ink-secondary)",
                marginBottom: "1.5rem",
              }}
            >
              Published reports are immediately visible to everyone at{" "}
              <Link href="/reports" style={{ textDecoration: "underline" }}>
                /reports
              </Link>
              .
            </p>

            {publishMsg && (
              <div className="notice-banner notice-success">
                <CheckCircle2
                  size={15}
                  style={{ verticalAlign: "middle", marginRight: "0.4rem" }}
                />
                {publishMsg}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="rep-title">
                Report Title *
              </label>
              <input
                id="rep-title"
                className="form-input"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Raman Spectroscopy of Catalyst Degradation"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rep-subtitle">
                Subtitle
              </label>
              <input
                id="rep-subtitle"
                className="form-input"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Brief one-line study summary"
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
              }}
            >
              <div className="form-group">
                <label className="form-label" htmlFor="rep-category">
                  Discipline / Category
                </label>
                <input
                  id="rep-category"
                  className="form-input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="rep-authors">
                  Authors (comma-separated)
                </label>
                <input
                  id="rep-authors"
                  className="form-input"
                  value={authors}
                  onChange={(e) => setAuthors(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rep-abstract">
                Abstract *
              </label>
              <textarea
                id="rep-abstract"
                className="form-textarea"
                required
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                placeholder="Concise summary of the study, methods, and main quantitative result..."
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rep-methodology">
                Materials &amp; Methodology
              </label>
              <textarea
                id="rep-methodology"
                className="form-textarea"
                value={methodology}
                onChange={(e) => setMethodology(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rep-conclusions">
                Conclusions
              </label>
              <textarea
                id="rep-conclusions"
                className="form-textarea"
                value={conclusions}
                onChange={(e) => setConclusions(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rep-pdf">
                Optional Amazon S3 / External PDF URL
              </label>
              <input
                id="rep-pdf"
                type="url"
                className="form-input"
                value={pdfUrl}
                onChange={(e) => setPdfUrl(e.target.value)}
                placeholder="https://your-bucket.s3.amazonaws.com/report.pdf"
              />
            </div>

            <button
              id="publish-report-submit"
              type="submit"
              className="btn btn-primary"
              disabled={publishing}
            >
              {publishing ? "Publishing..." : "Publish Public Report"}
            </button>
          </form>

          <aside className="panel">
            <span className="eyebrow" style={{ marginBottom: "0.5rem" }}>
              Live Archive
            </span>
            <h3 style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>
              Published Reports ({reports.length})
            </h3>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.85rem",
              }}
            >
              {reports.map((rep) => (
                <div
                  key={rep.slug}
                  style={{
                    paddingBottom: "0.85rem",
                    borderBottom: "1px solid var(--border-subtle)",
                  }}
                >
                  <div
                    className="mono"
                    style={{ fontSize: "0.72rem", color: "var(--ink-tertiary)" }}
                  >
                    {rep.publishedAt} · {rep.category}
                  </div>
                  <Link
                    href={`/reports/${rep.slug}`}
                    style={{
                      fontWeight: 500,
                      fontSize: "0.94rem",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      marginTop: "0.2rem",
                    }}
                  >
                    <span>{rep.title}</span>
                    <ExternalLink size={13} />
                  </Link>
                </div>
              ))}
            </div>
          </aside>
        </section>
      )}
    </div>
  );
}
