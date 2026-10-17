"use server";

import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/prisma";

const PLAN_CREDITS = {
  free: 1,
  starter: 5,
  pro: 15,
};

export const switchPlan = async ({ planSlug }) => {
  const user = await currentUser();
  if (!user) throw new Error("Please sign in to change your plan.");

  const normalized = String(planSlug || "").toLowerCase();
  if (!["free", "starter", "pro"].includes(normalized)) {
    throw new Error("Invalid plan selected.");
  }

  const dbUser = await db.user.findUnique({
    where: { clerkUserId: user.id },
  });

  if (!dbUser) {
    throw new Error("Account not initialized yet. Please complete onboarding.");
  }

  if (dbUser.currentPlan === normalized) {
    return {
      success: true,
      currentPlan: normalized,
      credits: dbUser.credits,
      addedCredits: 0,
    };
  }

  const oldAllowance = PLAN_CREDITS[dbUser.currentPlan] ?? 1;
  const newAllowance = PLAN_CREDITS[normalized];
  // Grant additional credits when upgrading; keep existing credits on downgrade
  const addedCredits =
    newAllowance > oldAllowance ? newAllowance - oldAllowance : 0;

  const updated = await db.$transaction(async (tx) => {
    const u = await tx.user.update({
      where: { id: dbUser.id },
      data: {
        currentPlan: normalized,
        creditsLastAllocatedAt: new Date(),
        ...(addedCredits > 0 && {
          credits: { increment: addedCredits },
        }),
      },
    });

    if (addedCredits > 0) {
      await tx.creditTransaction.create({
        data: {
          userId: dbUser.id,
          amount: addedCredits,
          type: "CREDIT_PURCHASE",
        },
      });
    }

    return u;
  });

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/appointments");
  revalidatePath("/dashboard");

  return {
    success: true,
    currentPlan: updated.currentPlan,
    credits: updated.credits,
    addedCredits,
  };
};

export const getBillingAndNotifications = async () => {
  const user = await currentUser();
  if (!user) return null;

  const dbUser = await db.user.findUnique({
    where: { clerkUserId: user.id },
    select: {
      id: true,
      role: true,
      credits: true,
      creditBalance: true,
      currentPlan: true,
      transactions: {
        orderBy: { createdAt: "desc" },
        take: 15,
        select: {
          id: true,
          amount: true,
          type: true,
          createdAt: true,
        },
      },
      bookingsAsInterviewee: {
        where: {
          OR: [
            { status: "SCHEDULED", startTime: { gte: new Date() } },
            { status: "COMPLETED", feedback: { isNot: null } },
          ],
        },
        orderBy: { startTime: "asc" },
        take: 8,
        select: {
          id: true,
          status: true,
          startTime: true,
          streamCallId: true,
          interviewer: { select: { name: true } },
          feedback: { select: { id: true, overallRating: true, createdAt: true } },
        },
      },
      bookingsAsInterviewer: {
        where: { status: "SCHEDULED", startTime: { gte: new Date() } },
        orderBy: { startTime: "asc" },
        take: 5,
        select: {
          id: true,
          startTime: true,
          streamCallId: true,
          interviewee: { select: { name: true } },
        },
      },
      payouts: {
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          credits: true,
          netAmount: true,
          status: true,
          createdAt: true,
        },
      },
    },
  });

  if (!dbUser) return null;

  const notifications = [];

  if (dbUser.role === "INTERVIEWEE") {
    for (const b of dbUser.bookingsAsInterviewee) {
      if (b.status === "SCHEDULED") {
        notifications.push({
          id: `upcoming-${b.id}`,
          kind: "session",
          title: `Upcoming session with ${b.interviewer?.name || "Interviewer"}`,
          subtitle: new Date(b.startTime).toLocaleString(),
          href: `/appointments`,
          createdAt: b.startTime,
        });
      } else if (b.feedback) {
        notifications.push({
          id: `feedback-${b.feedback.id}`,
          kind: "feedback",
          title: `AI Feedback ready (${b.feedback.overallRating})`,
          subtitle: `Session with ${b.interviewer?.name || "Interviewer"}`,
          href: `/appointments`,
          createdAt: b.feedback.createdAt,
        });
      }
    }
  } else if (dbUser.role === "INTERVIEWER") {
    for (const b of dbUser.bookingsAsInterviewer) {
      notifications.push({
        id: `host-${b.id}`,
        kind: "session",
        title: `Session booked by ${b.interviewee?.name || "Candidate"}`,
        subtitle: new Date(b.startTime).toLocaleString(),
        href: `/dashboard`,
        createdAt: b.startTime,
      });
    }
    for (const p of dbUser.payouts) {
      notifications.push({
        id: `payout-${p.id}`,
        kind: "payout",
        title:
          p.status === "PROCESSED"
            ? `Payout processed ($${p.netAmount.toFixed(2)})`
            : `Withdrawal processing (${p.credits} cr)`,
        subtitle: new Date(p.createdAt).toLocaleDateString(),
        href: `/dashboard`,
        createdAt: p.createdAt,
      });
    }
  }

  return {
    role: dbUser.role,
    credits: dbUser.credits,
    creditBalance: dbUser.creditBalance,
    currentPlan: dbUser.currentPlan,
    transactions: dbUser.transactions.map((t) => ({
      ...t,
      createdAt: t.createdAt.toISOString(),
    })),
    notifications: notifications.map((n) => ({
      ...n,
      createdAt: new Date(n.createdAt).toISOString(),
    })),
  };
};
