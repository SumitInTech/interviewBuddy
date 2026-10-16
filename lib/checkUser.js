import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "./prisma";

export const PLAN_CREDITS = {
  pro: 15,
  starter: 5,
  free: 1,
};

const getClerkActivePlan = async () => {
  try {
    const { has } = await auth();
    if (has?.({ plan: "pro" })) return "pro";
    if (has?.({ plan: "starter" })) return "starter";
  } catch {
    // Fallback when auth/billing check fails (e.g. offline)
  }
  return null;
};

const shouldAllocateCredits = (dbUser, effectivePlan) => {
  if (dbUser.currentPlan !== effectivePlan) return true;
  if (!dbUser.creditsLastAllocatedAt) return true;

  const now = new Date();
  const last = new Date(dbUser.creditsLastAllocatedAt);
  const isNewMonth =
    now.getFullYear() > last.getFullYear() || now.getMonth() > last.getMonth();

  return isNewMonth;
};

const findUser = async (clerkUserId) => {
  return db.user.findUnique({
    where: { clerkUserId },
  });
};

export const checkUser = async () => {
  try {
    const user = await currentUser();
    if (!user) return null;

    const clerkPlan = await getClerkActivePlan();
    let loggedInUser = await findUser(user.id);

    if (loggedInUser) {
      if (loggedInUser.role === "INTERVIEWER") return loggedInUser;

      // Use Clerk's active plan if subscribed via Clerk Billing; otherwise preserve DB plan
      const effectivePlan = clerkPlan ?? loggedInUser.currentPlan ?? "free";
      const credits = PLAN_CREDITS[effectivePlan] ?? 1;

      if (shouldAllocateCredits(loggedInUser, effectivePlan)) {
        const rolledCredits = credits + (loggedInUser.credits ?? 0);

        return await db.user.update({
          where: { clerkUserId: user.id },
          data: {
            credits: rolledCredits,
            currentPlan: effectivePlan,
            creditsLastAllocatedAt: new Date(),
          },
        });
      }

      return loggedInUser;
    }

    const initialPlan = clerkPlan ?? "free";
    const initialCredits = PLAN_CREDITS[initialPlan] ?? 1;
    const email = user.emailAddresses?.[0]?.emailAddress ?? "";
    const name =
      [user.firstName, user.lastName].filter(Boolean).join(" ") ||
      user.username ||
      email.split("@")[0] ||
      "User";

    return await db.user.create({
      data: {
        clerkUserId: user.id,
        name,
        imageUrl: user.imageUrl,
        email,
        credits: initialCredits,
        currentPlan: initialPlan,
        creditsLastAllocatedAt: new Date(),
      },
    });
  } catch (error) {
    if (error?.digest === "DYNAMIC_SERVER_USAGE") throw error;
    console.error("checkUser error:", error.message);
    return null;
  }
};
