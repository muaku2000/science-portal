import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText, CreditCard } from "lucide-react";
import { listReports, SERVICE_OFFERINGS } from "@/lib/store";

function formatUsd(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export default async function HomePage() {
  const reports = await listReports();

  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Open-Access Scientific Publication</span>
            <h1 className="hero-title">
              Reproducible research reports, freely open to everyone.
            </h1>
            <p className="hero-lead">
              Explore peer-ready analytical chemistry, environmental sensing,
              and computational physics reports with full quantitative tables—or
              commission custom laboratory analysis directly online.
            </p>

            <div className="hero-actions">
              <Link
                href="/reports"
                id="hero-read-reports"
                className="btn btn-primary"
              >
                <FileText size={16} />
                <span>Read Scientific Reports</span>
              </Link>
              <Link
                href="/order"
                id="hero-place-order"
                className="btn btn-secondary"
              >
                <CreditCard size={16} />
                <span>Order &amp; Make Payment</span>
              </Link>
            </div>

            <div className="hero-meta-bar">
              <div>
                <span className="hero-stat-value">{reports.length}</span>
                <span className="hero-stat-label">Open Reports Published</span>
              </div>
              <div>
                <span className="hero-stat-value">100%</span>
                <span className="hero-stat-label">Free Public Access</span>
              </div>
              <div>
                <span className="hero-stat-value">Stripe</span>
                <span className="hero-stat-label">Secure Online Checkout</span>
              </div>
            </div>
          </div>

          <figure className="hero-figure-frame" style={{ margin: 0 }}>
            <Image
              src="/images/scientific-editorial.jpg"
              alt="Spectroscopic contour curves and botanical analytical illustration"
              width={1376}
              height={768}
              preload
              sizes="(max-width: 960px) 100vw, 520px"
            />
            <figcaption className="figure-caption">
              <span>FIG. 01 — UV-VIS &amp; ATR-FTIR SPECTRAL ARCHIVE</span>
              <span>CC-BY 4.0</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Latest Publications</span>
              <h2 className="section-title">Open Scientific Reports</h2>
              <p className="section-subtitle">
                Every report includes full methodology, statistical tables, and
                print-ready formatting accessible without login.
              </p>
            </div>
            <Link
              href="/reports"
              id="view-all-reports"
              className="btn btn-secondary btn-sm"
            >
              <span>Browse Full Archive</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="report-list">
            {reports.slice(0, 3).map((report) => (
              <article key={report.slug} className="report-row">
                <div className="report-row-meta">
                  <span className="report-category">{report.category}</span>
                  <span className="report-date">{report.publishedAt}</span>
                  <span className="report-doi">DOI: {report.doi}</span>
                </div>

                <div>
                  <Link
                    href={`/reports/${report.slug}`}
                    className="report-title-link"
                  >
                    {report.title}
                  </Link>
                  <p className="report-abstract">{report.abstract}</p>
                  <div className="report-authors">
                    {report.authors.join(", ")} · {report.readTimeMinutes} min
                    read
                  </div>
                </div>

                <div>
                  <Link
                    href={`/reports/${report.slug}`}
                    className="btn btn-ghost btn-sm"
                  >
                    <span>Read</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Commission &amp; Support</span>
              <h2 className="section-title">
                Analytical Services &amp; Online Payment
              </h2>
              <p className="section-subtitle">
                Select a research service or support open science. Payments are
                processed securely and tracked immediately in our order system.
              </p>
            </div>
          </div>

          <div className="services-grid">
            {SERVICE_OFFERINGS.map((service) => (
              <div key={service.id} className="service-card">
                <div>
                  <div className="service-price-row">
                    <span className="service-price">
                      {formatUsd(service.priceCents)}
                    </span>
                    <span className="service-turnaround">
                      {service.turnaround}
                    </span>
                  </div>
                  <h3 className="service-name">{service.name}</h3>
                  <p className="service-desc">{service.description}</p>
                  <ul className="deliverables-list">
                    {service.deliverables.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/order?service=${service.id}`}
                  id={`order-service-${service.id}`}
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                >
                  <span>Order &amp; Pay {formatUsd(service.priceCents)}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
