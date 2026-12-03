import { NextResponse } from "next/server";
import { createOrder, getServiceById } from "@/lib/store";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      serviceId?: string;
      customerName?: string;
      customerEmail?: string;
      organization?: string;
      notes?: string;
    };

    const service = body.serviceId ? getServiceById(body.serviceId) : undefined;
    if (!service) {
      return NextResponse.json(
        { error: "Please select a valid service or offering." },
        { status: 400 }
      );
    }

    const customerName = body.customerName?.trim() || "";
    const customerEmail = body.customerEmail?.trim() || "";
    if (!customerName || !customerEmail || !customerEmail.includes("@")) {
      return NextResponse.json(
        { error: "Please provide your name and a valid email address." },
        { status: 400 }
      );
    }

    const origin =
      process.env.NEXT_PUBLIC_SITE_URL ||
      request.headers.get("origin") ||
      "http://localhost:3000";

    const stripe = getStripe();

    if (stripe) {
      const order = await createOrder({
        customerName,
        customerEmail,
        organization: body.organization?.trim() || undefined,
        serviceId: service.id,
        serviceName: service.name,
        amountCents: service.priceCents,
        currency: "usd",
        status: "pending",
        notes: body.notes?.trim() || undefined,
        paymentMode: "stripe",
      });

      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: customerEmail,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: service.priceCents,
              product_data: {
                name: service.name,
                description: service.tagline,
              },
            },
          },
        ],
        metadata: {
          orderId: order.id,
          serviceId: service.id,
        },
        success_url: `${origin}/order/success?orderId=${encodeURIComponent(
          order.id
        )}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/order?cancelled=1`,
      });

      return NextResponse.json({
        mode: "stripe",
        orderId: order.id,
        checkoutUrl: session.url,
      });
    }

    // Demo mode when STRIPE_SECRET_KEY is not configured yet
    const demoOrder = await createOrder({
      customerName,
      customerEmail,
      organization: body.organization?.trim() || undefined,
      serviceId: service.id,
      serviceName: service.name,
      amountCents: service.priceCents,
      currency: "usd",
      status: "paid",
      notes: body.notes?.trim() || undefined,
      paymentMode: "demo",
    });

    return NextResponse.json({
      mode: "demo",
      orderId: demoOrder.id,
      checkoutUrl: `/order/success?orderId=${encodeURIComponent(
        demoOrder.id
      )}&demo=1`,
    });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json(
      { error: "Unable to initiate checkout. Please try again." },
      { status: 500 }
    );
  }
}
