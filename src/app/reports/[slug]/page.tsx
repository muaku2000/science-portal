import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getReportBySlug, listReports } from "@/lib/store";
import { ReportActions } from "@/components/ReportActions";

export async function generateStaticParams() {
  const reports = await listReports();
  return reports.map((report) => ({ slug: report.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const report = await getReportBySlug(slug);
  if (!report) {
    return { title: "Report Not Found" };
  }
  return {
    title: `${report.title} — Vance Research Lab`,
    description: report.abstract.slice(0, 155),
  };
}

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const report = await getReportBySlug(slug);

  if (!report) {
    notFound();
  }

  return (
    <article className="reading-container">
      <header className="article-header">
        <div className="no-print" style={{ marginBottom: "1.25rem" }}>
          <Link
            href="/reports"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.86rem",
              color: "var(--accent-primary)",
              fontWeight: 500,
            }}
          >
            <ArrowLeft size={15} />
            <span>Back to All Reports</span>
          </Link>
        </div>

        <span className="eyebrow">{report.category}</span>
        <h1 className="article-title">{report.title}</h1>
        <p className="article-subtitle">{report.subtitle}</p>

        <div className="article-meta-row">
          <span>
            <strong style={{ color: "var(--ink-primary)" }}>Authors:</strong>{" "}
            {report.authors.join(", ")}
          </span>
          <span className="mono">Published: {report.publishedAt}</span>
          <span className="mono">DOI: {report.doi}</span>
        </div>

        <ReportActions report={report} />
      </header>

      <div className="article-body">
        <section className="abstract-box">
          <span className="eyebrow" style={{ marginBottom: "0.5rem" }}>
            Abstract
          </span>
          <p style={{ fontSize: "1rem", lineHeight: 1.75 }}>
            {report.abstract}
          </p>
        </section>

        <section className="article-section">
          <h2>1. Key Findings</h2>
          <ul className="findings-list">
            {report.keyFindings.map((finding, idx) => (
              <li key={idx}>{finding}</li>
            ))}
          </ul>
        </section>

        <section className="article-section">
          <h2>2. Materials &amp; Methodology</h2>
          <p>{report.methodology}</p>
        </section>

        <section className="article-section">
          <h2>3. Quantitative Results</h2>
          <p style={{ marginBottom: "1.25rem" }}>{report.resultsSummary}</p>

          {report.dataTable.length > 0 && (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Control</th>
                    <th>Treatment</th>
                    <th>Delta</th>
                    <th>p-value</th>
                  </tr>
                </thead>
                <tbody>
                  {report.dataTable.map((row) => (
                    <tr key={row.parameter}>
                      <td style={{ fontWeight: 500 }}>{row.parameter}</td>
                      <td className="mono">{row.control}</td>
                      <td className="mono">{row.treatment}</td>
                      <td className="mono">{row.delta}</td>
                      <td className="mono">{row.pValue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="article-section">
          <h2>4. Conclusions</h2>
          <p>{report.conclusions}</p>
        </section>

        {report.references.length > 0 && (
          <section className="article-section">
            <h2>References</h2>
            <ol
              style={{
                paddingLeft: "1.25rem",
                color: "var(--ink-secondary)",
                fontSize: "0.92rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              {report.references.map((ref, idx) => (
                <li key={idx}>{ref}</li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </article>
  );
}
