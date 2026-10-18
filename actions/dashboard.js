"use server";

import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { request } from "@arcjet/next";
import { createRateLimiter, checkRateLimit } from "@/lib/arcjet";
import { Resend } from "resend";
import { WithdrawalRequestEmail } from "@/emails/WithdrawalRequestEmail";
import { render } from "@react-email/render";

const resend = new Resend(process.env.RESEND_API_KEY);
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "piyushagarwalvo@gmail.com";

const withdrawalLimiter = createRateLimiter({
  refillRate: 1,
  interval: "1h",
  capacity: 3,
});

// ─── AVAILABILITY ─────────────────────────────────────────────────────────────

export const setAvailability = async (payload) => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const dbUser = await db.user.findUnique({ where: { clerkUserId: user.id } });
  if (!dbUser || dbUser.role !== "INTERVIEWER") throw new Error("Forbidden");

  const windows = Array.isArray(payload?.windows)
    ? payload.windows
    : payload?.startTime && payload?.endTime
    ? [{ startTime: payload.startTime, endTime: payload.endTime }]
    : [];

  if (windows.length === 0) {
    throw new Error("Please select at least one date and time window.");
  }

  for (const w of windows) {
    const start = new Date(w.startTime);
    const end = new Date(w.endTime);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new Error("Invalid start or end time.");
    }
    if (end - start < 45 * 60 * 1000) {
      throw new Error(
        "Each availability window must be at least 45 minutes long."
      );
    }
  }

  try {
    await db.$transaction(async (tx) => {
      for (const w of windows) {
        const start = new Date(w.startTime);
        const end = new Date(w.endTime);

        const dayStart = new Date(start);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(start);
        dayEnd.setHours(23, 59, 59, 999);

        await tx.availability.deleteMany({
          where: {
            interviewerId: dbUser.id,
            status: "AVAILABLE",
            startTime: { gte: dayStart, lte: dayEnd },
          },
        });

        await tx.availability.create({
          data: {
            interviewerId: dbUser.id,
            startTime: start,
            endTime: end,
            status: "AVAILABLE",
          },
        });
      }
    });

    revalidatePath("/dashboard");
    revalidatePath("/explore");
    revalidatePath(`/interviewers/${dbUser.id}`);
    return { success: true, count: windows.length };
  } catch (err) {
    console.error(err);
    throw new Error(err?.message || "Failed to save availability");
  }
};

export const deleteAvailability = async ({ availabilityId }) => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const dbUser = await db.user.findUnique({ where: { clerkUserId: user.id } });
  if (!dbUser || dbUser.role !== "INTERVIEWER") throw new Error("Forbidden");

  const existing = await db.availability.findUnique({
    where: { id: availabilityId },
  });
  if (!existing || existing.interviewerId !== dbUser.id) {
    throw new Error("Availability slot not found");
  }

  await db.availability.delete({ where: { id: availabilityId } });

  revalidatePath("/dashboard");
  revalidatePath("/explore");
  revalidatePath(`/interviewers/${dbUser.id}`);
  return { success: true };
};

export const getAvailability = async () => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const dbUser = await db.user.findUnique({ where: { clerkUserId: user.id } });
  if (!dbUser) throw new Error("User not found");

  const rows = await db.availability.findMany({
    where: {
      interviewerId: dbUser.id,
      status: "AVAILABLE",
      endTime: { gte: new Date() },
    },
    orderBy: { startTime: "asc" },
  });

  return rows.map((r) => ({
    id: r.id,
    startTime: r.startTime.toISOString(),
    endTime: r.endTime.toISOString(),
    status: r.status,
  }));
};

// ─── APPOINTMENTS ─────────────────────────────────────────────────────────────

export const getInterviewerAppointments = async () => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const dbUser = await db.user.findUnique({ where: { clerkUserId: user.id } });
  if (!dbUser) throw new Error("User not found");

  return db.booking.findMany({
    where: { interviewerId: dbUser.id },
    include: {
      interviewee: { select: { name: true, imageUrl: true, email: true } },
      feedback: true,
    },
    orderBy: { startTime: "desc" },
  });
};

// ─── EARNINGS / WITHDRAWAL ────────────────────────────────────────────────────

export const getInterviewerStats = async () => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const dbUser = await db.user.findUnique({
    where: { clerkUserId: user.id },
    select: {
      creditBalance: true,
      creditRate: true,
      bookingsAsInterviewer: {
        select: { creditsCharged: true, status: true },
      },
    },
  });
  if (!dbUser) throw new Error("User not found");

  const totalEarned = dbUser.bookingsAsInterviewer.reduce(
    (sum, b) => sum + b.creditsCharged,
    0
  );
  const completedSessions = dbUser.bookingsAsInterviewer.filter(
    (b) => b.status === "COMPLETED"
  ).length;

  return {
    creditBalance: dbUser.creditBalance,
    creditRate: dbUser.creditRate,
    totalEarned,
    completedSessions,
  };
};

// Assignment
export const requestWithdrawal = async ({
  credits,
  paymentMethod,
  paymentDetail,
}) => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const req = await request();
  const rateLimitError = await checkRateLimit(withdrawalLimiter, req, user.id);
  if (rateLimitError) throw new Error(rateLimitError);

  const dbUser = await db.user.findUnique({ where: { clerkUserId: user.id } });
  if (!dbUser || dbUser.role !== "INTERVIEWER") throw new Error("Forbidden");

  if (!credits || credits <= 0) throw new Error("Invalid credit amount");
  if (credits > dbUser.creditBalance)
    throw new Error("Insufficient credit balance");
  if (!paymentMethod || !paymentDetail)
    throw new Error("Payment details required");

  const PLATFORM_FEE = 0.2;
  const netAmount = credits * (1 - PLATFORM_FEE) * 5;
  const platformFee = credits * PLATFORM_FEE * 5;

  try {
    const [payout] = await db.$transaction([
      db.payout.create({
        data: {
          interviewerId: dbUser.id,
          credits,
          platformFee,
          netAmount,
          paymentMethod,
          paymentDetail,
          status: "PROCESSING",
        },
      }),
      db.user.update({
        where: { id: dbUser.id },
        data: { creditBalance: { decrement: credits } },
      }),
    ]);

    // Fire admin email — non-blocking, failure won't affect the user
    try {
      const reviewUrl = `${process.env.NEXT_PUBLIC_APP_URL}/payout/${payout.id}`;
      const html = await render(
        WithdrawalRequestEmail({
          interviewerName: dbUser.name ?? "Unknown",
          interviewerEmail: dbUser.email,
          credits,
          platformFee,
          netAmount,
          paymentMethod,
          paymentDetail,
          reviewUrl,
        })
      );
      await resend.emails.send({
        from: "InterviewBuddy <onboarding@resend.dev>",
        to: ADMIN_EMAIL,
        subject: `Withdrawal Request — ${dbUser.name} · ${credits} credits`,
        html,
      });
    } catch (emailErr) {
      console.error("Withdrawal email failed:", emailErr);
    }

    revalidatePath("/dashboard");
    return { success: true, netAmount };
  } catch (err) {
    console.error(err);
    throw new Error("Withdrawal request failed");
  }
};

export const updateInterviewerProfile = async ({
  title,
  company,
  yearsExp,
  bio,
  categories,
  creditRate,
}) => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const dbUser = await db.user.findUnique({ where: { clerkUserId: user.id } });
  if (!dbUser || dbUser.role !== "INTERVIEWER") throw new Error("Forbidden");

  if (!title?.trim() || !company?.trim() || !yearsExp || !bio?.trim() || !categories?.length) {
    throw new Error("Please complete all profile fields.");
  }

  const parsedRate = Number(creditRate);
  if (!Number.isInteger(parsedRate) || parsedRate < 1 || parsedRate > 10) {
    throw new Error("Credit rate must be between 1 and 10 credits.");
  }

  await db.user.update({
    where: { id: dbUser.id },
    data: {
      title: title.trim(),
      company: company.trim(),
      yearsExp: Number(yearsExp),
      bio: bio.trim(),
      categories,
      creditRate: parsedRate,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/explore");
  revalidatePath(`/interviewers/${dbUser.id}`);

  return { success: true };
};

export const getWithdrawalHistory = async () => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const dbUser = await db.user.findUnique({ where: { clerkUserId: user.id } });
  if (!dbUser) throw new Error("User not found");

  return db.payout.findMany({
    where: { interviewerId: dbUser.id },
    orderBy: { createdAt: "desc" },
  });
};
