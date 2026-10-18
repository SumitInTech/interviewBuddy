"use server";

import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";

export const getInterviewers = async () => {
  const user = await currentUser();

  try {
    const interviewers = await db.user.findMany({
      where: {
        role: "INTERVIEWER",
        ...(user && { clerkUserId: { not: user.id } }),
      },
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
          select: { startTime: true, endTime: true },
          orderBy: { startTime: "asc" },
        },
        bookingsAsInterviewer: {
          where: { feedback: { sessionRating: { not: null } } },
          select: {
            feedback: { select: { sessionRating: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return interviewers.map((i) => {
      const ratings = i.bookingsAsInterviewer
        .map((b) => b.feedback?.sessionRating)
        .filter((r) => typeof r === "number");
      const avgRating =
        ratings.length > 0
          ? Number(
              (ratings.reduce((s, r) => s + r, 0) / ratings.length).toFixed(1)
            )
          : null;

      return {
        id: i.id,
        name: i.name,
        imageUrl: i.imageUrl,
        title: i.title,
        company: i.company,
        yearsExp: i.yearsExp,
        bio: i.bio,
        categories: i.categories,
        creditRate: i.creditRate,
        availabilities: i.availabilities.map((a) => ({
          startTime: a.startTime.toISOString(),
          endTime: a.endTime.toISOString(),
        })),
        avgRating,
        reviewCount: ratings.length,
      };
    });
  } catch (err) {
    console.error("getInterviewers error:", err);
    return [];
  }
};
