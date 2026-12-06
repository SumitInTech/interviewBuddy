import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import PageHeader from "@/components/reusables";
import {
  getAvailability,
  getInterviewerAppointments,
  getInterviewerStats,
  getWithdrawalHistory,
} from "@/actions/dashboard";
import DashboardTabs from "./components/DashboardTabs";
import { getCurrentUser } from "@/actions/user";

export const dynamic = "force-dynamic";

export default async function InterviewerDashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/");

  const dbUser = await getCurrentUser();
  if (!dbUser || dbUser.role === "UNASSIGNED") redirect("/onboarding");
  if (dbUser.role !== "INTERVIEWER") redirect("/explore");

  const [availability, appointments, stats, withdrawalHistory] =
    await Promise.all([
      getAvailability(),
      getInterviewerAppointments(),
      getInterviewerStats(),
      getWithdrawalHistory(),
    ]);

  return (
    <main className="min-h-screen bg-black">
      <PageHeader
        label="Interviewer dashboard"
        gray="Welcome back,"
        gold={dbUser.name?.split(" ")[0] ?? "Interviewer"}
        description={
          dbUser.title && dbUser.company
            ? `${dbUser.title} · ${dbUser.company}`
            : undefined
        }
        right={
          <div>
            <p className="text-xs text-stone-600">Credit balance</p>
            <p className="font-serif text-3xl leading-none bg-linear-to-br from-amber-300 to-amber-500 bg-clip-text text-transparent text-right">
              {stats?.creditBalance ?? 0}
            </p>
          </div>
        }
      />

      <DashboardTabs
        dbUser={dbUser}
        availability={availability}
        appointments={appointments}
        stats={stats}
        withdrawalHistory={withdrawalHistory}
      />
    </main>
  );
}
