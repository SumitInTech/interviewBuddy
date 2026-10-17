import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

async function fetchClerkBillingPlans(secretKey) {
  const res = await fetch("https://api.clerk.com/v1/billing/plans", {
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      // ignore parse failure
    }
    const code = parsed?.errors?.[0]?.code;
    return { ok: false, status: res.status, code, raw: text };
  }

  const json = await res.json();
  const list = Array.isArray(json) ? json : json?.data ?? [];
  const plans = {};
  for (const p of list) {
    const identifier = p?.slug || p?.key || p?.name;
    if (identifier && p?.id) {
      plans[String(identifier).toLowerCase()] = p.id;
    }
    if (p?.name && p?.id) {
      plans[String(p.name).toLowerCase()] = p.id;
    }
  }
  return { ok: true, plans };
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ billingEnabled: false, plans: {} });
  }

  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json({ billingEnabled: false, plans: {} });
  }

  try {
    const result = await fetchClerkBillingPlans(secretKey);
    if (!result.ok) {
      return NextResponse.json({
        billingEnabled: false,
        plans: {},
        reason:
          result.code === "billing_not_enabled"
            ? "billing_not_enabled"
            : "unavailable",
      });
    }

    return NextResponse.json({
      billingEnabled: true,
      plans: result.plans,
    });
  } catch {
    return NextResponse.json({
      billingEnabled: false,
      plans: {},
      reason: "offline",
    });
  }
}

export async function POST(req) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await req.json().catch(() => ({}));
  const secretKey = process.env.CLERK_SECRET_KEY;

  if (!secretKey) {
    return NextResponse.json(
      { error: "Clerk secret key is not configured." },
      { status: 500 }
    );
  }

  try {
    const result = await fetchClerkBillingPlans(secretKey);

    if (!result.ok) {
      if (result.code === "billing_not_enabled") {
        return NextResponse.json(
          {
            error:
              "Clerk Billing is not enabled yet. Open Clerk Dashboard → Billing → Settings to enable Billing and create 'starter' and 'pro' plans.",
            code: "billing_not_enabled",
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { error: `Clerk Billing check failed (${result.status}).` },
        { status: 400 }
      );
    }

    const matchedId = slug ? result.plans[String(slug).toLowerCase()] : null;
    if (!matchedId) {
      return NextResponse.json(
        {
          error: `Plan "${slug}" not found in Clerk Dashboard → Billing → Plans. Create a plan with slug "${slug}".`,
          code: "plan_not_found",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ useClientCheckout: true, planId: matchedId });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Unable to reach Clerk Billing API." },
      { status: 500 }
    );
  }
}
