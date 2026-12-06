"use server";

import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { StreamClient } from "@stream-io/node-sdk";

function cleanName(raw, fallback = "Participant") {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === "null null" || trimmed === "null") {
    return fallback;
  }
  return trimmed;
}

export const getCallData = async (callId) => {
  const user = await currentUser();
  if (!user) return { error: "Unauthorized" };

  const booking = await db.booking.findUnique({
    where: { streamCallId: callId },
    include: {
      interviewer: {
        select: {
          id: true,
          clerkUserId: true,
          name: true,
          email: true,
          title: true,
          company: true,
          imageUrl: true,
          categories: true,
        },
      },
      interviewee: {
        select: {
          id: true,
          clerkUserId: true,
          name: true,
          email: true,
          imageUrl: true,
        },
      },
    },
  });

  if (!booking) return { error: "Call not found" };

  const isInterviewer = booking.interviewer.clerkUserId === user.id;
  const isInterviewee = booking.interviewee.clerkUserId === user.id;
  if (!isInterviewer && !isInterviewee) return { error: "Forbidden" };

  const clerkDisplayName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.username ||
    user.emailAddresses?.[0]?.emailAddress?.split("@")[0] ||
    null;

  const interviewerName = cleanName(
    booking.interviewer.name,
    booking.interviewer.email?.split("@")[0] || "Interviewer"
  );
  const intervieweeName = cleanName(
    booking.interviewee.name,
    booking.interviewee.email?.split("@")[0] || "Candidate"
  );

  const resolvedCurrentName = cleanName(
    isInterviewer ? interviewerName : intervieweeName,
    clerkDisplayName || (isInterviewer ? "Interviewer" : "Candidate")
  );

  const streamClient = new StreamClient(
    process.env.NEXT_PUBLIC_STREAM_API_KEY,
    process.env.STREAM_SECRET_KEY
  );

  // Ensure both Stream user records carry clean names instead of "null null"
  try {
    await streamClient.upsertUsers([
      {
        id: booking.interviewer.clerkUserId,
        name: interviewerName,
        image: booking.interviewer.imageUrl ?? undefined,
        role: "user",
      },
      {
        id: booking.interviewee.clerkUserId,
        name: intervieweeName,
        image: booking.interviewee.imageUrl ?? undefined,
        role: "user",
      },
    ]);
  } catch (err) {
    console.warn("Stream upsertUsers warning:", err?.message || err);
  }

  const token = streamClient.generateUserToken({
    user_id: user.id,
    validity_in_seconds: 60 * 60,
  });

  return {
    token,
    isInterviewer,
    currentUser: {
      id: user.id,
      name: resolvedCurrentName,
      imageUrl: user.imageUrl,
    },
    booking: {
      id: booking.id,
      interviewer: {
        ...booking.interviewer,
        name: interviewerName,
      },
      interviewee: {
        ...booking.interviewee,
        name: intervieweeName,
      },
      categories: booking.interviewer.categories,
      startTime: booking.startTime.toISOString(),
      endTime: booking.endTime.toISOString(),
    },
  };
};
