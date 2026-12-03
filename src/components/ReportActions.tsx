"use client";

import { useState } from "react";
import { Printer, Copy, Check, ExternalLink } from "lucide-react";
import { ScientificReport } from "@/lib/types";

export function ReportActions({ report }: { report: ScientificReport }) {
  const [copied, setCopied] = useState(false);

  const bibtex = `@techreport{${report.slug.replace(/-/g, "_")},
  author = {${report.authors.join(" and ")}},
  title = {${report.title}},
  year = {${report.publishedAt.slice(0, 4)}},
  doi = {${report.doi}},
  institution = {Vance Research Lab}
}`;

  async function copyCitation() {
    try {
      await navigator.clipboard.writeText(bibtex);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard failures in restricted contexts
    }
  }

  return (
    <div className="article-actions">
      <button
        type="button"
        id="report-print-btn"
        className="btn btn-primary btn-sm"
        onClick={() => window.print()}
      >
        <Printer size={15} />
        <span>Print / Save PDF</span>
      </button>

      <button
        type="button"
        id="report-cite-btn"
        className="btn btn-secondary btn-sm"
        onClick={copyCitation}
      >
        {copied ? <Check size={15} /> : <Copy size={15} />}
        <span>{copied ? "BibTeX Copied" : "Copy BibTeX Citation"}</span>
      </button>

      {report.pdfUrl && (
        <a
          href={report.pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary btn-sm"
        >
          <ExternalLink size={15} />
          <span>Download Source PDF</span>
        </a>
      )}
    </div>
  );
}
