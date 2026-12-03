import fs from "fs/promises";
import path from "path";
import os from "os";
import { Order, OrderStatus, ScientificReport, ServiceOffering } from "./types";

export const SERVICE_OFFERINGS: ServiceOffering[] = [
  {
    id: "custom-assay-analysis",
    name: "Custom Spectroscopic & Sample Analysis",
    tagline: "Quantitative laboratory assay with full statistical breakdown",
    description:
      "Submit your raw experimental spectra or sample dataset for independent verification, baseline correction, peak deconvolution, and reproducible statistical reporting.",
    priceCents: 24900,
    turnaround: "5 business days",
    deliverables: [
      "Cleaned dataset in CSV & Parquet formats",
      "Publication-ready high-resolution figures (SVG/PDF)",
      "Full statistical uncertainty & p-value summary",
    ],
  },
  {
    id: "research-consultation",
    name: "1-on-1 Research & Methodology Review",
    tagline: "60-minute technical review of experimental design or manuscript",
    description:
      "Direct consultation covering experimental controls, statistical power analysis, instrumentation calibration, or pre-submission peer review feedback.",
    priceCents: 12000,
    turnaround: "Scheduled within 48 hours",
    deliverables: [
      "60-minute live technical session",
      "Annotated review memo with prioritized recommendations",
      "Follow-up Q&A via email for 7 days",
    ],
  },
  {
    id: "open-research-sponsorship",
    name: "Open Science Lab Patronage",
    tagline: "Fund open-access datasets, reagents, and public reports",
    description:
      "Directly support independent, open-access scientific publications. All resulting data and reports remain freely readable by everyone without paywalls.",
    priceCents: 5000,
    turnaround: "Immediate receipt",
    deliverables: [
      "Official funding receipt for institutional records",
      "Optional acknowledgment in the next published report",
      "Early notification when new open datasets are released",
    ],
  },
];

const SEED_REPORTS: ScientificReport[] = [
  {
    slug: "spectroscopic-stability-botanical-polyphenols-2026",
    doi: "10.5281/zenodo.2026.01482",
    title:
      "Thermal & Photolytic Stability of Botanical Polyphenols Under Controlled Humidity",
    subtitle:
      "A 90-day UV-Vis and FTIR spectroscopic characterization across four environmental storage regimes",
    category: "Analytical Chemistry",
    authors: ["Dr. Elena Vance", "M. K. Takahashi"],
    publishedAt: "2026-11-12",
    readTimeMinutes: 7,
    abstract:
      "Polyphenolic extracts exhibit wide variability in shelf-life depending on ambient humidity and spectral irradiance. Here we quantify degradation kinetics across 144 replicate samples stored under controlled thermal (4 °C, 22 °C, 38 °C) and photolytic conditions over 90 days. Using baseline-corrected UV-Vis absorbance at 280 nm and attenuated total reflectance FTIR, we identify a critical relative humidity threshold (RH > 62%) above which oxidative polymerization accelerates by 3.4×.",
    keyFindings: [
      "Samples stored in amber borosilicate at 4 °C and 35% RH retained 97.4% ± 0.8% active phenolic concentration after 90 days.",
      "Relative humidity above 62% triggered non-linear degradation even in complete darkness (p < 0.001).",
      "FTIR carbonyl stretch shifts at 1712 cm⁻¹ provide an early non-destructive marker of oxidation 14 days prior to colorimetric change.",
    ],
    methodology:
      "Standardized ethanolic extracts (10 mg/mL) were aliquoted into sealed quartz and amber glass vials across four climatic chambers. Triplicate absorbance spectra (200–700 nm, 1 nm resolution) and ATR-FTIR spectra (4000–650 cm⁻¹, 32 scans) were acquired at days 0, 7, 14, 30, 60, and 90. First-order decay constants were fitted via nonlinear least squares with 95% bootstrap confidence intervals.",
    resultsSummary:
      "Across all regimes, light exclusion reduced degradation rate constants by 58%, while combined temperature and humidity control accounted for 84% of total observed variance (R² = 0.842).",
    dataTable: [
      {
        parameter: "Retention at 280 nm (90d)",
        control: "97.4% ± 0.8%",
        treatment: "68.2% ± 2.1%",
        delta: "-29.2%",
        pValue: "< 0.001",
      },
      {
        parameter: "Decay Constant k (day⁻¹)",
        control: "0.0003",
        treatment: "0.0042",
        delta: "+13.0×",
        pValue: "< 0.001",
      },
      {
        parameter: "Carbonyl Index (1712/1605)",
        control: "0.14 ± 0.02",
        treatment: "0.49 ± 0.05",
        delta: "+0.35",
        pValue: "0.002",
      },
      {
        parameter: "Antioxidant Capacity (DPPH)",
        control: "94.1% ± 1.2%",
        treatment: "61.8% ± 3.0%",
        delta: "-32.3%",
        pValue: "< 0.001",
      },
    ],
    conclusions:
      "Desiccant-stabilized cold storage in UV-attenuating containers is sufficient to preserve polyphenolic integrity for multi-month analytical campaigns. The FTIR carbonyl ratio offers a rapid, reagent-free quality check suitable for routine laboratory audits.",
    references: [
      "Chen, L., & Patel, R. (2024). Kinetic modeling of phenolic oxidation in aqueous-ethanolic matrices. Journal of Analytical Photochemistry, 48(3), 211–224.",
      "Okafor, N. et al. (2025). ATR-FTIR chemometrics for rapid botanical extract authentication. Analytical Methods, 17(1), 88–99.",
      "ISO 14502-1: Determination of substances characteristic of botanical extracts.",
    ],
  },
  {
    slug: "low-cost-microfluidic-impedance-water-quality",
    doi: "10.5281/zenodo.2026.01109",
    title:
      "Field Validation of Open-Hardware Microfluidic Impedance Sensors for Dissolved Ion Monitoring",
    subtitle:
      "Comparative accuracy against ICP-MS across 36 freshwater watershed sampling sites",
    category: "Environmental Engineering",
    authors: ["Dr. Elena Vance", "S. Al-Mansoor"],
    publishedAt: "2026-09-28",
    readTimeMinutes: 6,
    abstract:
      "Continuous watershed monitoring is frequently constrained by the capital cost of laboratory mass spectrometry. We evaluate a \$42 open-hardware microfluidic electrochemical impedance spectrometer (EIS) deployed across 36 river and reservoir sites. Paired validation against benchtop ICP-MS demonstrates strong linearity (R² = 0.964) for total dissolved ionic conductivity and nitrate proxy bands between 5 and 450 mg/L.",
    keyFindings: [
      "Sensor drift remained under 1.9% over 21 days of continuous field immersion after applying a 2-point temperature compensation curve.",
      "Multi-frequency phase angle measurements (100 Hz to 100 kHz) reliably separated biofouling artifacts from true ionic spikes.",
      "Total bill-of-materials cost per deployed node was \$42.10, enabling 15× denser spatial sampling.",
    ],
    methodology:
      "Gold-plated interdigitated electrodes (50 µm pitch) were integrated into 3D-printed flow cells with automated peristaltic flushing every 6 hours. Grab samples were collected in parallel at all 36 watershed stations, acidified to pH < 2, and analyzed within 48 hours via accredited ICP-MS.",
    resultsSummary:
      "Bland-Altman analysis confirmed a mean bias of +1.4 mg/L with 95% limits of agreement well within EPA Tier-2 screening tolerances for decentralized watershed surveillance.",
    dataTable: [
      {
        parameter: "Linearity vs ICP-MS (R²)",
        control: "0.999 (Bench)",
        treatment: "0.964 (Field)",
        delta: "-0.035",
        pValue: "< 0.001",
      },
      {
        parameter: "21-Day Baseline Drift",
        control: "0.4% ± 0.1%",
        treatment: "1.8% ± 0.4%",
        delta: "+1.4%",
        pValue: "0.018",
      },
      {
        parameter: "Limit of Detection (mg/L)",
        control: "0.2",
        treatment: "4.6",
        delta: "+4.4",
        pValue: "—",
      },
      {
        parameter: "Unit Hardware Cost (USD)",
        control: "$68,000",
        treatment: "$42.10",
        delta: "-99.9%",
        pValue: "—",
      },
    ],
    conclusions:
      "Low-cost microfluidic impedance nodes cannot replace trace-element ICP-MS for regulatory compliance, but they provide an accurate, scalable early-warning network capable of flagging runoff anomalies in real time.",
    references: [
      "Martinez, A. et al. (2023). Portable electrochemical impedance spectroscopy for environmental sensing. Sensors & Actuators B, 390, 133912.",
      "U.S. EPA Method 200.8: Determination of Trace Elements in Waters and Wastes by ICP-MS.",
    ],
  },
  {
    slug: "bayesian-calibration-thermal-imaging-arrays",
    doi: "10.5281/zenodo.2026.00874",
    title:
      "Hierarchical Bayesian Calibration of Uncooled Microbolometer Thermal Imaging Arrays",
    subtitle:
      "Reducing non-uniformity noise in ambient-temperature scientific thermography without mechanical shutters",
    category: "Computational Physics",
    authors: ["Dr. Elena Vance"],
    publishedAt: "2026-07-19",
    readTimeMinutes: 8,
    abstract:
      "Uncooled LWIR microbolometers suffer from focal-plane gain drift that traditionally requires frequent mechanical shutter interruptions. We introduce a lightweight hierarchical Bayesian calibration model that estimates per-pixel offset drift directly from scene motion and housing thermistor telemetry, lowering root-mean-square temperature error from 1.82 °C to 0.31 °C.",
    keyFindings: [
      "Shutterless operation eliminated 100% of frame-drop artifacts during high-speed thermal transient recordings.",
      "RMSE against a NIST-traceable blackbody reference dropped by 82.9% across a 15–85 °C target range.",
      "Inference executes in 4.2 ms per 640×512 frame on standard ARM edge hardware.",
    ],
    methodology:
      "Calibration sequences were captured across six blackbody setpoints (15 °C to 85 °C) while cycling camera enclosure temperature from 10 °C to 40 °C. A hierarchical Gaussian prior coupled neighboring pixel gain coefficients to prevent overfitting during sparse-scene updates.",
    resultsSummary:
      "Across 12 hours of continuous bench testing, the shutterless Bayesian model outperformed standard two-point factory non-uniformity correction (NUC) at every ambient temperature step.",
    dataTable: [
      {
        parameter: "Temperature RMSE (°C)",
        control: "1.82 °C",
        treatment: "0.31 °C",
        delta: "-82.9%",
        pValue: "< 0.001",
      },
      {
        parameter: "Spatial Noise NETD (mK)",
        control: "68 mK",
        treatment: "39 mK",
        delta: "-42.6%",
        pValue: "< 0.001",
      },
      {
        parameter: "Frame Drop Rate (%)",
        control: "2.4%",
        treatment: "0.0%",
        delta: "-2.4%",
        pValue: "< 0.001",
      },
    ],
    conclusions:
      "Software-driven Bayesian calibration unlocks laboratory-grade thermography from compact, shutterless microbolometers, enabling uninterrupted long-duration thermal monitoring.",
    references: [
      "Nugent, P. W., Shaw, J. A., & Pust, N. J. (2022). Correcting for focal-plane-array temperature dependence in microbolometer infrared cameras. Optical Engineering, 52(6).",
    ],
  },
];

const SEED_ORDERS: Order[] = [
  {
    id: "ORD-2026-1042",
    customerName: "Dr. Marcus Holloway",
    customerEmail: "m.holloway@pacificbio.edu",
    organization: "Pacific BioLabs",
    serviceId: "custom-assay-analysis",
    serviceName: "Custom Spectroscopic & Sample Analysis",
    amountCents: 24900,
    currency: "usd",
    status: "paid",
    notes: "12 FTIR CSV spectra from batch #4B — requesting baseline correction & peak table.",
    paymentMode: "demo",
    createdAt: "2026-11-29T14:22:00.000Z",
    updatedAt: "2026-11-29T14:23:10.000Z",
  },
  {
    id: "ORD-2026-1041",
    customerName: "Claire Lindqvist",
    customerEmail: "claire@nordicwatershed.org",
    organization: "Nordic Watershed Initiative",
    serviceId: "research-consultation",
    serviceName: "1-on-1 Research & Methodology Review",
    amountCents: 12000,
    currency: "usd",
    status: "fulfilled",
    notes: "Reviewing EIS sensor calibration curves before spring deployment.",
    paymentMode: "demo",
    createdAt: "2026-11-24T09:15:00.000Z",
    updatedAt: "2026-11-26T17:40:00.000Z",
  },
  {
    id: "ORD-2026-1040",
    customerName: "Kenji Sato",
    customerEmail: "k.sato@openmetrics.jp",
    organization: "OpenMetrics Foundation",
    serviceId: "open-research-sponsorship",
    serviceName: "Open Science Lab Patronage",
    amountCents: 5000,
    currency: "usd",
    status: "paid",
    notes: "Supporting open-access spectroscopic datasets.",
    paymentMode: "demo",
    createdAt: "2026-11-18T19:05:00.000Z",
    updatedAt: "2026-11-18T19:05:30.000Z",
  },
];

async function getDataDir(): Promise<string> {
  const localDir = path.join(process.cwd(), "data");
  try {
    await fs.mkdir(localDir, { recursive: true });
    const probe = path.join(localDir, ".write-check");
    await fs.writeFile(probe, "ok", "utf8");
    await fs.unlink(probe);
    return localDir;
  } catch {
    const tmpDir = path.join(os.tmpdir(), "science-portal-data");
    await fs.mkdir(tmpDir, { recursive: true });
    return tmpDir;
  }
}

async function readJsonFile<T>(filename: string, seedData: T): Promise<T> {
  const dir = await getDataDir();
  const filePath = path.join(/*turbopackIgnore: true*/ dir, filename);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    await fs.writeFile(filePath, JSON.stringify(seedData, null, 2), "utf8");
    return seedData;
  }
}

async function writeJsonFile<T>(filename: string, data: T): Promise<void> {
  const dir = await getDataDir();
  const filePath = path.join(/*turbopackIgnore: true*/ dir, filename);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

// --- Reports Repository ---

export async function listReports(): Promise<ScientificReport[]> {
  const reports = await readJsonFile<ScientificReport[]>(
    "reports.json",
    SEED_REPORTS
  );
  return reports.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getReportBySlug(
  slug: string
): Promise<ScientificReport | undefined> {
  const reports = await listReports();
  return reports.find((r) => r.slug === slug);
}

export async function addReport(
  report: ScientificReport
): Promise<ScientificReport> {
  const reports = await listReports();
  const filtered = reports.filter((r) => r.slug !== report.slug);
  filtered.unshift(report);
  await writeJsonFile("reports.json", filtered);
  return report;
}

// --- Orders Repository ---

export async function listOrders(): Promise<Order[]> {
  const orders = await readJsonFile<Order[]>("orders.json", SEED_ORDERS);
  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getOrderById(id: string): Promise<Order | undefined> {
  const orders = await listOrders();
  return orders.find((o) => o.id === id);
}

export async function createOrder(
  input: Omit<Order, "id" | "createdAt" | "updatedAt">
): Promise<Order> {
  const orders = await listOrders();
  const now = new Date().toISOString();
  const id = `ORD-${new Date().getFullYear()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;
  const order: Order = {
    ...input,
    id,
    createdAt: now,
    updatedAt: now,
  };
  orders.unshift(order);
  await writeJsonFile("orders.json", orders);
  return order;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order | null> {
  const orders = await listOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  orders[idx] = {
    ...orders[idx],
    status,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile("orders.json", orders);
  return orders[idx];
}

export async function markOrderPaidByStripeSession(
  stripeSessionId: string
): Promise<Order | null> {
  const orders = await listOrders();
  const idx = orders.findIndex((o) => o.stripeSessionId === stripeSessionId);
  if (idx === -1) return null;
  orders[idx] = {
    ...orders[idx],
    status: "paid",
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile("orders.json", orders);
  return orders[idx];
}

export function getServiceById(id: string): ServiceOffering | undefined {
  return SERVICE_OFFERINGS.find((s) => s.id === id);
}
