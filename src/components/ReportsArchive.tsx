"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { ScientificReport } from "@/lib/types";

export function ReportsArchive({ reports }: { reports: ScientificReport[] }) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(reports.map((r) => r.category)));
    return ["All", ...unique];
  }, [reports]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      const matchesCat =
        selectedCategory === "All" || r.category === selectedCategory;
      const matchesQuery =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.abstract.toLowerCase().includes(q) ||
        r.doi.toLowerCase().includes(q) ||
        r.authors.some((a) => a.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [reports, query, selectedCategory]);

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-pills" role="group" aria-label="Filter by discipline">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`filter-btn ${
                selectedCategory === cat ? "active" : ""
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ position: "relative", minWidth: "260px" }}>
          <Search
            size={15}
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "0.8rem",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--ink-tertiary)",
            }}
          />
          <input
            id="reports-search-input"
            type="search"
            aria-label="Search scientific reports by title, DOI, or author"
            className="form-input"
            style={{ paddingLeft: "2.25rem" }}
            placeholder="Search title, DOI, or author..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="notice-banner">
          No scientific reports match your search criteria.
        </div>
      ) : (
        <div className="report-list">
          {filtered.map((report) => (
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
                  {report.authors.join(", ")} · {report.readTimeMinutes} min read
                </div>
              </div>

              <div>
                <Link
                  href={`/reports/${report.slug}`}
                  className="btn btn-secondary btn-sm"
                >
                  <span>Full Report</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
