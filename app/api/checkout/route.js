import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

export async function POST(req) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { planId, planPeriod } = await req.json();

  if (!planId) {
    return NextResponse.json(
      { error: "Missing planId" },
      { status: 400 }
    );
  }

  try {
    const CLERK_SECRET_KEY = process.env.CLERK_SECRET_KEY;
    const CLERK_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

    if (!CLERK_SECRET_KEY) {
      return NextResponse.json(
        { error: "Clerk secret key not configured" },
        { status: 500 }
      );
    }

    // Create a Clerk Checkout Session via the backend API
    const res = await fetch(
      "https://api.clerk.com/v1/billing/checkout_sessions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${CLERK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          plan_id: planId,
          plan_period: planPeriod || "month",
          success_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/dashboard?upgraded=true`,
          cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/dashboard?cancelled=true`,
        }),
      }
    );

    if (!res.ok) {
      const err = await res.text();
      console.error("Clerk API error:", err);
      return NextResponse.json(
        { error: `Clerk API returned ${res.status}: ${err}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json({ url: data.url });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
