"use client";

import { useAuth, Show, SignInButton } from "@clerk/nextjs";
import { CheckoutButton } from "@clerk/nextjs/experimental";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PLANS } from "@/lib/data";
import { switchPlan } from "@/actions/billing";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";

const ENV_PLAN_IDS = {
  starter: process.env.NEXT_PUBLIC_CLERK_STARTER_PLAN_ID || null,
  pro: process.env.NEXT_PUBLIC_CLERK_PRO_PLAN_ID || null,
};

const PER_SESSION_HINT = {
  free: "1 session included monthly",
  starter: "$5.80 per 45-min session",
  pro: "$4.60 per 45-min session · Best value",
};

export default function PricingSection({ userPlan = null, onPlanChanged }) {
  const { has, userId } = useAuth();
  const router = useRouter();
  const [clerkPlans, setClerkPlans] = useState({});
  const [billingEnabled, setBillingEnabled] = useState(false);
  const [selectedDbPlan, setSelectedDbPlan] = useState(userPlan);
  const [switchingSlug, setSwitchingSlug] = useState(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setSelectedDbPlan(userPlan);
  }, [userPlan]);

  const isSignedIn = !!userId;
  const isOnClerkPro = isSignedIn && has?.({ plan: "pro" });
  const isOnClerkStarter = isSignedIn && has?.({ plan: "starter" });

  const clerkActivePlan = isOnClerkPro
    ? "pro"
    : isOnClerkStarter
    ? "starter"
    : null;

  const activePlanSlug = isSignedIn
    ? clerkActivePlan || selectedDbPlan || "free"
    : null;

  useEffect(() => {
    if (!isSignedIn) return;

    let cancelled = false;
    fetch("/api/checkout")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setBillingEnabled(!!data?.billingEnabled);
        setClerkPlans(data?.plans ?? {});
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isSignedIn]);

  const handlePlanSwitch = async (plan) => {
    if (!isSignedIn || switchingSlug) return;
    setSwitchingSlug(plan.slug);
    try {
      const result = await switchPlan({ planSlug: plan.slug });
      setSelectedDbPlan(result.currentPlan);
      toast.success(
        result.addedCredits > 0
          ? `${plan.name} plan activated — +${result.addedCredits} credits added.`
          : `Switched to ${plan.name} plan.`
      );
      onPlanChanged?.(result);
      startTransition(() => {
        router.refresh();
      });
    } catch (err) {
      toast.error(err?.message || "Unable to update plan right now.");
    } finally {
      setSwitchingSlug(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {PLANS.map((plan) => {
          const isActive = activePlanSlug === plan.slug;
          const resolvedPlanId =
            clerkPlans[plan.slug] || ENV_PLAN_IDS[plan.slug] || null;
          const canUseClerkCheckout =
            isSignedIn && billingEnabled && !!resolvedPlanId;

          const planRank = { free: 0, starter: 1, pro: 2 };
          const currentRank = planRank[activePlanSlug ?? "free"] ?? 0;
          const targetRank = planRank[plan.slug] ?? 0;

          const ctaLabel =
            switchingSlug === plan.slug
              ? "Updating…"
              : targetRank < currentRank
              ? `Switch to ${plan.name}`
              : targetRank > currentRank
              ? `Choose ${plan.name}`
              : "Get started";

          return (
            <div
              key={plan.name}
              className={`relative rounded-2xl p-8 lg:p-9 h-full flex flex-col transition-all duration-300 ${
                plan.featured
                  ? "bg-[#131317] border border-amber-400/25 shadow-[0_20px_60px_-30px_rgba(251,191,36,0.2)]"
                  : "bg-[#0c0c0f] border border-white/10 hover:border-white/20"
              } ${isActive ? "ring-1 ring-amber-400/45" : ""}`}
            >
              {plan.featured && (
                <div className="absolute top-0 inset-x-8 h-px bg-linear-to-r from-transparent via-amber-400/60 to-transparent" />
              )}

              <div className="flex items-center justify-between gap-2 mb-6">
                <span className="text-xs font-medium tracking-[0.16em] uppercase text-stone-400">
                  {plan.name}
                </span>
                {isActive ? (
                  <span className="text-[11px] font-medium text-emerald-400">
                    Current
                  </span>
                ) : plan.featured ? (
                  <span className="text-[11px] font-medium text-amber-400">
                    Most chosen
                  </span>
                ) : null}
              </div>

              <div className="flex items-baseline gap-1.5">
                <span
                  className={`font-serif text-5xl leading-none tracking-tight ${
                    plan.featured ? "text-amber-300" : "text-stone-100"
                  }`}
                >
                  {plan.price}
                </span>
                <span className="text-xs text-stone-500">/ month</span>
              </div>

              <div className="mt-3 flex flex-col gap-0.5">
                <p className="text-sm font-medium text-stone-200">
                  {plan.credits}
                </p>
                <p className="text-xs text-stone-500">
                  {PER_SESSION_HINT[plan.slug]}
                </p>
              </div>

              <div className="h-px bg-white/8 my-7" />

              <ul className="space-y-3 mb-9 flex-1">
                {plan.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2.5 text-sm text-stone-300 font-light"
                  >
                    <Check
                      size={14}
                      className={`mt-1 shrink-0 ${
                        plan.featured ? "text-amber-400" : "text-stone-500"
                      }`}
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {isActive ? (
                <Button
                  variant="outline"
                  disabled
                  className="w-full border-white/10 bg-white/3 text-stone-400 cursor-not-allowed"
                >
                  Current plan
                </Button>
              ) : canUseClerkCheckout ? (
                <Show when="signed-in">
                  <CheckoutButton
                    planId={resolvedPlanId}
                    planPeriod="month"
                    onSubscriptionComplete={() => {
                      toast.success("Plan updated — refreshing credits.");
                      router.refresh();
                    }}
                  >
                    <Button
                      variant={plan.featured ? "gold" : "outline"}
                      className="w-full cursor-pointer"
                    >
                      {ctaLabel}
                    </Button>
                  </CheckoutButton>
                </Show>
              ) : isSignedIn ? (
                <Button
                  variant={plan.featured ? "gold" : "outline"}
                  className="w-full cursor-pointer"
                  disabled={!!switchingSlug || isPending}
                  onClick={() => handlePlanSwitch(plan)}
                >
                  {ctaLabel}
                </Button>
              ) : (
                <SignInButton mode="modal">
                  <Button
                    variant={plan.featured ? "gold" : "outline"}
                    className="w-full cursor-pointer"
                  >
                    {plan.slug === "free" ? "Start free" : ctaLabel}
                  </Button>
                </SignInButton>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-center text-xs text-stone-600">
        Unused credits roll over monthly · Switch or cancel anytime
        {isSignedIn && !billingEnabled
          ? " · Test environment (no live card charged)"
          : ""}
      </p>
    </div>
  );
}
