import type { Metadata } from "next";
import { SERVICE_OFFERINGS } from "@/lib/store";
import { isStripeConfigured } from "@/lib/stripe";
import { OrderForm } from "@/components/OrderForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order & Make Payment — Vance Research Lab",
  description:
    "Commission custom scientific analysis, book a research consultation, or support open-access publications via secure online checkout.",
};

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; cancelled?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="container">
      <header className="page-header">
        <span className="eyebrow">Secure Online Payment</span>
        <h1 className="page-title">Order &amp; Checkout</h1>
        <p className="section-subtitle">
          Choose a service below and complete payment online. Your order is
          logged immediately for review in the lab&apos;s admin console.
        </p>
      </header>

      <OrderForm
        offerings={SERVICE_OFFERINGS}
        initialServiceId={params.service}
        stripeEnabled={isStripeConfigured()}
        cancelled={params.cancelled === "1"}
      />
    </div>
  );
}
