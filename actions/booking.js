"use server";

import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { StreamClient } from "@stream-io/node-sdk";
import { revalidatePath } from "next/cache";
import { request } from "@arcjet/next";
import { createRateLimiter, checkRateLimit } from "@/lib/arcjet";
import { Resend } from "resend";

const bookingLimiter = createRateLimiter({
  refillRate: 2,
  interval: "1h",
  capacity: 5,
});

export const getInterviewerProfile = async (interviewerId) => {
  try {
    const interviewer = await db.user.findUnique({
      where: { id: interviewerId, role: "INTERVIEWER" },
      select: {
        id: true,
        name: true,
        imageUrl: true,
        title: true,
        company: true,
        yearsExp: true,
        bio: true,
        categories: true,
        creditRate: true,
        availabilities: {
          where: {
            status: "AVAILABLE",
            endTime: { gte: new Date() },
          },
          select: { id: true, startTime: true, endTime: true },
          orderBy: { startTime: "asc" },
        },
        bookingsAsInterviewer: {
          where: {
            OR: [
              { status: "SCHEDULED" },
              { feedback: { sessionRating: { not: null } } },
            ],
          },
          select: {
            id: true,
            status: true,
            startTime: true,
            endTime: true,
            interviewee: { select: { name: true, imageUrl: true } },
            feedback: {
              select: {
                sessionRating: true,
                sessionComment: true,
                createdAt: true,
              },
            },
          },
          orderBy: { startTime: "desc" },
        },
      },
    });

    if (!interviewer) return null;

    const scheduledBookings = interviewer.bookingsAsInterviewer
      .filter((b) => b.status === "SCHEDULED")
      .map((b) => ({ startTime: b.startTime, endTime: b.endTime }));

    const reviews = interviewer.bookingsAsInterviewer
      .filter((b) => b.feedback?.sessionRating != null)
      .map((b) => ({
        id: b.id,
        rating: b.feedback.sessionRating,
        comment: b.feedback.sessionComment,
        reviewerName: b.interviewee?.name ?? "Candidate",
        reviewerImage: b.interviewee?.imageUrl ?? null,
        createdAt: b.feedback.createdAt.toISOString(),
      }));

    const avgRating =
      reviews.length > 0
        ? Number(
            (
              reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            ).toFixed(1)
          )
        : null;

    return {
      ...interviewer,
      availabilities: interviewer.availabilities.map((a) => ({
        id: a.id,
        startTime: a.startTime.toISOString(),
        endTime: a.endTime.toISOString(),
      })),
      bookingsAsInterviewer: scheduledBookings.map((b) => ({
        startTime: b.startTime.toISOString(),
        endTime: b.endTime.toISOString(),
      })),
      reviews,
      avgRating,
      reviewCount: reviews.length,
    };
  } catch (err) {
    console.error("getInterviewerProfile error:", err);
    throw new Error("Failed to fetch interviewer profile");
  }
};

export const bookSlot = async ({ interviewerId, startTime, endTime }) => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const req = await request();
  const rateLimitError = await checkRateLimit(bookingLimiter, req, user.id);
  if (rateLimitError) throw new Error(rateLimitError);

  const [dbUser, interviewer] = await Promise.all([
    db.user.findUnique({ where: { clerkUserId: user.id } }),
    db.user.findUnique({ where: { id: interviewerId } }),
  ]);

  if (!dbUser || dbUser.role !== "INTERVIEWEE")
    throw new Error("Only interviewees can book sessions");
  if (!interviewer || interviewer.role !== "INTERVIEWER")
    throw new Error("Interviewer not found");

  const credits = interviewer.creditRate ?? 1;

  if (dbUser.credits < credits)
    throw new Error("Insufficient credits. Please upgrade your plan.");

  const conflict = await db.booking.findFirst({
    where: {
      interviewerId,
      status: "SCHEDULED",
      startTime: { lt: new Date(endTime) },
      endTime: { gt: new Date(startTime) },
    },
  });
  if (conflict)
    throw new Error("This slot was just booked. Please pick another.");

  let streamCallId;
  try {
    const streamClient = new StreamClient(
      process.env.NEXT_PUBLIC_STREAM_API_KEY,
      process.env.STREAM_SECRET_KEY
    );

    await streamClient.upsertUsers([
      {
        id: dbUser.clerkUserId,
        name: dbUser.name ?? "Interviewee",
        image: dbUser.imageUrl ?? undefined,
        role: "user",
      },
      {
        id: interviewer.clerkUserId,
        name: interviewer.name ?? "Interviewer",
        image: interviewer.imageUrl ?? undefined,
        role: "user",
      },
    ]);

    streamCallId = `mock_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    const call = streamClient.video.call("default", streamCallId);

    await call.getOrCreate({
      data: {
        created_by_id: dbUser.clerkUserId,
        members: [
          { user_id: dbUser.clerkUserId, role: "host" },
          { user_id: interviewer.clerkUserId, role: "host" },
        ],
        settings_override: {
          recording: { mode: "available", quality: "1080p" },
          screensharing: { enabled: true },
          transcription: { mode: "auto-on" },
        },
      },
    });
  } catch (err) {
    console.error("Stream call creation failed:", err);
    throw new Error("Failed to create video call. Please try again.");
  }

  try {
    const booking = await db.$transaction(async (tx) => {
      const newBooking = await tx.booking.create({
        data: {
          intervieweeId: dbUser.id,
          interviewerId,
          startTime: new Date(startTime),
          endTime: new Date(endTime),
          status: "SCHEDULED",
          creditsCharged: credits,
          streamCallId,
        },
      });

      await tx.creditTransaction.create({
        data: {
          userId: dbUser.id,
          amount: -credits,
          type: "BOOKING_DEDUCTION",
          bookingId: newBooking.id,
        },
      });

      await tx.user.update({
        where: { id: dbUser.id },
        data: { credits: { decrement: credits } },
      });
      await tx.user.update({
        where: { id: interviewerId },
        data: { creditBalance: { increment: credits } },
      });

      return newBooking;
    });

    // Non-blocking confirmation email
    if (process.env.RESEND_API_KEY && dbUser.email) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: "InterviewBuddy <onboarding@resend.dev>",
          to: dbUser.email,
          subject: `Session Confirmed with ${interviewer.name}`,
          html: `<p>Hi ${dbUser.name ?? "there"},</p><p>Your mock interview with <strong>${interviewer.name}</strong> is confirmed for <strong>${new Date(startTime).toUTCString()}</strong>.</p><p>Join link: ${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/call/${streamCallId}</p>`,
        });
      } catch (emailErr) {
        console.warn("Booking email skipped:", emailErr?.message || emailErr);
      }
    }

    revalidatePath(`/interviewers/${interviewerId}`);
    revalidatePath("/appointments");
    revalidatePath("/dashboard");

    return { success: true, bookingId: booking.id, streamCallId };
  } catch (err) {
    console.error("bookSlot transaction failed:", err);
    throw new Error("Booking failed. Please try again.");
  }
};

export const cancelBooking = async ({ bookingId }) => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const dbUser = await db.user.findUnique({ where: { clerkUserId: user.id } });
  if (!dbUser) throw new Error("User not found");

  const booking = await db.booking.findUnique({
    where: { id: bookingId },
  });
  if (!booking) throw new Error("Booking not found");

  const isParticipant =
    booking.intervieweeId === dbUser.id || booking.interviewerId === dbUser.id;
  if (!isParticipant) throw new Error("Forbidden");

  if (booking.status !== "SCHEDULED") {
    throw new Error("Only scheduled sessions can be cancelled.");
  }

  await db.$transaction(async (tx) => {
    await tx.booking.update({
      where: { id: booking.id },
      data: { status: "CANCELLED" },
    });

    await tx.user.update({
      where: { id: booking.intervieweeId },
      data: { credits: { increment: booking.creditsCharged } },
    });

    await tx.user.update({
      where: { id: booking.interviewerId },
      data: { creditBalance: { decrement: booking.creditsCharged } },
    });

    await tx.creditTransaction.create({
      data: {
        userId: booking.intervieweeId,
        amount: booking.creditsCharged,
        type: "ADMIN_ADJUSTMENT",
        bookingId: booking.id,
      },
    });
  });

  revalidatePath("/appointments");
  revalidatePath("/dashboard");
  revalidatePath("/explore");
  revalidatePath(`/interviewers/${booking.interviewerId}`);

  return { success: true };
};

export const rescheduleBooking = async ({ bookingId, startTime, endTime }) => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const dbUser = await db.user.findUnique({ where: { clerkUserId: user.id } });
  if (!dbUser) throw new Error("User not found");

  const booking = await db.booking.findUnique({
    where: { id: bookingId },
  });
  if (!booking) throw new Error("Booking not found");
  if (booking.intervieweeId !== dbUser.id) throw new Error("Forbidden");
  if (booking.status !== "SCHEDULED") {
    throw new Error("Only scheduled sessions can be rescheduled.");
  }

  const conflict = await db.booking.findFirst({
    where: {
      id: { not: booking.id },
      interviewerId: booking.interviewerId,
      status: "SCHEDULED",
      startTime: { lt: new Date(endTime) },
      endTime: { gt: new Date(startTime) },
    },
  });
  if (conflict) {
    throw new Error("That slot was just booked. Please pick another.");
  }

  await db.booking.update({
    where: { id: booking.id },
    data: {
      startTime: new Date(startTime),
      endTime: new Date(endTime),
    },
  });

  revalidatePath("/appointments");
  revalidatePath("/dashboard");
  revalidatePath(`/interviewers/${booking.interviewerId}`);

  return { success: true };
};

export const submitSessionReview = async ({
  bookingId,
  sessionRating,
  sessionComment,
}) => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  const rating = Number(sessionRating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Please select a rating between 1 and 5 stars.");
  }

  const dbUser = await db.user.findUnique({ where: { clerkUserId: user.id } });
  if (!dbUser) throw new Error("User not found");

  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: { feedback: true },
  });
  if (!booking) throw new Error("Booking not found");
  if (booking.intervieweeId !== dbUser.id) throw new Error("Forbidden");

  if (booking.feedback) {
    await db.feedback.update({
      where: { bookingId: booking.id },
      data: {
        sessionRating: rating,
        sessionComment: sessionComment?.trim() || null,
      },
    });
  } else {
    await db.$transaction([
      db.feedback.create({
        data: {
          bookingId: booking.id,
          summary: "Candidate submitted a verified post-session review.",
          technical: "Evaluated live during the mock interview session.",
          communication: "Evaluated live during the mock interview session.",
          problemSolving: "Evaluated live during the mock interview session.",
          recommendation: "Session completed and rated by the candidate.",
          strengths: ["Completed live mock interview"],
          improvements: ["Continue practicing consistently"],
          overallRating: rating >= 4 ? "GOOD" : "AVERAGE",
          sessionRating: rating,
          sessionComment: sessionComment?.trim() || null,
        },
      }),
      db.booking.update({
        where: { id: booking.id },
        data: { status: "COMPLETED" },
      }),
    ]);
  }

  revalidatePath("/appointments");
  revalidatePath("/explore");
  revalidatePath(`/interviewers/${booking.interviewerId}`);

  return { success: true };
};
