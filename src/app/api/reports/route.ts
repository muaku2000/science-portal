import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { addReport, listReports } from "@/lib/store";
import { ScientificReport } from "@/lib/types";

export async function GET() {
  const reports = await listReports();
  return NextResponse.json({ reports });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<ScientificReport>;
    const title = body.title?.trim();
    const abstract = body.abstract?.trim();

    if (!title || !abstract) {
      return NextResponse.json(
        { error: "Title and abstract are required." },
        { status: 400 }
      );
    }

    const slug =
      (body.slug?.trim() ||
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")) +
      "-" +
      new Date().getFullYear();

    const report: ScientificReport = {
      slug,
      doi:
        body.doi?.trim() ||
        `10.5281/zenodo.${new Date().getFullYear()}.${Math.floor(
          10000 + Math.random() * 89999
        )}`,
      title,
      subtitle:
        body.subtitle?.trim() || "Open-access technical research report",
      category: body.category?.trim() || "General Research",
      authors:
        body.authors && body.authors.length > 0
          ? body.authors
          : ["Dr. Elena Vance"],
      publishedAt:
        body.publishedAt?.trim() || new Date().toISOString().slice(0, 10),
      readTimeMinutes: body.readTimeMinutes || 5,
      abstract,
      keyFindings:
        body.keyFindings && body.keyFindings.length > 0
          ? body.keyFindings
          : ["Primary experimental observations documented in full report."],
      methodology:
        body.methodology?.trim() ||
        "Standardized laboratory protocols and reproducible statistical analysis were applied.",
      resultsSummary:
        body.resultsSummary?.trim() ||
        "Detailed quantitative results are summarized below.",
      dataTable: body.dataTable || [],
      conclusions:
        body.conclusions?.trim() ||
        "These findings establish a reproducible baseline for future studies.",
      references: body.references || [],
      pdfUrl: body.pdfUrl?.trim() || undefined,
    };

    const created = await addReport(report);
    revalidatePath("/");
    revalidatePath("/reports");
    revalidatePath(`/reports/${created.slug}`);
    return NextResponse.json({ report: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to publish report." },
      { status: 400 }
    );
  }
}
