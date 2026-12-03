export type OrderStatus = "pending" | "paid" | "fulfilled" | "cancelled";

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  organization?: string;
  serviceId: string;
  serviceName: string;
  amountCents: number;
  currency: string;
  status: OrderStatus;
  notes?: string;
  stripeSessionId?: string;
  paymentMode: "stripe" | "demo";
  createdAt: string;
  updatedAt: string;
}

export interface ReportTableRow {
  parameter: string;
  control: string;
  treatment: string;
  delta: string;
  pValue: string;
}

export interface ScientificReport {
  slug: string;
  doi: string;
  title: string;
  subtitle: string;
  category: string;
  authors: string[];
  publishedAt: string;
  readTimeMinutes: number;
  abstract: string;
  keyFindings: string[];
  methodology: string;
  resultsSummary: string;
  dataTable: ReportTableRow[];
  conclusions: string;
  references: string[];
  pdfUrl?: string;
}

export interface ServiceOffering {
  id: string;
  name: string;
  tagline: string;
  description: string;
  priceCents: number;
  turnaround: string;
  deliverables: string[];
}
