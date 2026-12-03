import type { Metadata } from "next";
import { listReports } from "@/lib/store";
import { ReportsArchive } from "@/components/ReportsArchive";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Scientific Reports Archive — Vance Research Lab",
  description:
    "Browse and read open-access scientific reports, datasets, and quantitative experimental summaries.",
};

export default async function ReportsPage() {
  const reports = await listReports();

  return (
    <div className="container" style={{ paddingBottom: "4.5rem" }}>
      <header className="page-header">
        <span className="eyebrow">Open-Access Archive</span>
        <h1 className="page-title">Scientific Reports</h1>
        <p className="section-subtitle">
          All published reports are freely readable and printable by anyone.
          New reports published from the admin console appear here immediately.
        </p>
      </header>

      <ReportsArchive reports={reports} />
    </div>
  );
}
