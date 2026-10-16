"use server";

import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/prisma";

export const getCurrentUser = async () => {
  try {
    const user = await currentUser();
    if (!user) return null;

    return await db.user.findUnique({
      where: { clerkUserId: user.id },
      select: {
        id: true,
        role: true,
        name: true,
        title: true,
        company: true,
        yearsExp: true,
        bio: true,
        categories: true,
        creditRate: true,
        imageUrl: true,
        credits: true,
        creditBalance: true,
        currentPlan: true,
      },
    });
  } catch (error) {
    if (error?.digest === "DYNAMIC_SERVER_USAGE") throw error;
    return null;
  }
};

export const switchUserRole = async ({
  targetRole,
  title,
  company,
  yearsExp,
  bio,
  categories,
}) => {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");

  if (!["INTERVIEWEE", "INTERVIEWER"].includes(targetRole)) {
    throw new Error("Invalid role");
  }

  const dbUser = await db.user.findUnique({
    where: { clerkUserId: user.id },
  });
  if (!dbUser) throw new Error("User account not found");

  if (targetRole === "INTERVIEWER") {
    const hasExistingProfile =
      dbUser.title &&
      dbUser.company &&
      dbUser.yearsExp &&
      dbUser.bio &&
      dbUser.categories?.length > 0;

    const hasSubmittedProfile =
      title?.trim() &&
      company?.trim() &&
      yearsExp &&
      bio?.trim() &&
      categories?.length > 0;

    if (!hasExistingProfile && !hasSubmittedProfile) {
      return { needsProfile: true };
    }

    await db.user.update({
      where: { id: dbUser.id },
      data: {
        role: "INTERVIEWER",
        ...(hasSubmittedProfile && {
          title: title.trim(),
          company: company.trim(),
          yearsExp: Number(yearsExp),
          bio: bio.trim(),
          categories,
        }),
      },
    });
  } else {
    await db.user.update({
      where: { id: dbUser.id },
      data: {
        role: "INTERVIEWEE",
        credits: dbUser.credits > 0 ? dbUser.credits : 1,
      },
    });
  }

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/appointments");
  revalidatePath("/dashboard");
  revalidatePath("/practice");

  return { success: true, role: targetRole };
};
