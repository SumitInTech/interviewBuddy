import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getIntervieweeAppointments } from "@/actions/appointments";
import { getCurrentUser } from "@/actions/user";
import { AppointmentCard } from "@/components/AppointmentCard";
import PageHeader from "@/components/reusables";
import { Button } from "@/components/ui/button";
import { CalendarDays } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MyAppointmentsPage() {
  const user = await currentUser();
  if (!user) redirect("/");

  const [appointments, dbUser] = await Promise.all([
    getIntervieweeAppointments(),
    getCurrentUser(),
  ]);
  const userPlan = dbUser?.currentPlan ?? "free";

  const now = new Date();
  const liveNow = appointments.filter(
    (a) =>
      a.status === "SCHEDULED" &&
      new Date(a.startTime) <= now &&
      new Date(a.endTime) > now
  );
  const scheduled = appointments.filter(
    (a) => a.status === "SCHEDULED" && new Date(a.startTime) > now
  );
  const past = appointments.filter(
    (a) => a.status !== "SCHEDULED" || new Date(a.endTime) <= now
  );

  return (
    <main className="min-h-screen bg-black">
      <PageHeader
        label="My appointments"
        gray="Your interview"
        gold="sessions"
        description="All your live, upcoming, and past mock interviews in one place."
      />

      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-0 py-8 flex flex-col gap-12">
        {appointments.length === 0 && (
          <div className="flex flex-col items-center justify-center py-28 gap-5 text-center">
            <span className="w-16 h-16 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-3xl">
              <CalendarDays size={28} className="text-amber-400" />
            </span>
            <div>
              <p className="text-base text-stone-400 font-light">
                No sessions booked yet.
              </p>
              <p className="text-sm text-stone-600 mt-1">
                Browse expert interviewers and book your first session.
              </p>
            </div>
            <Button variant="gold" asChild>
              <Link href="/explore">Browse interviewers →</Link>
            </Button>
          </div>
        )}

        {liveNow.length > 0 && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <p className="text-xs font-semibold text-emerald-400 tracking-widest uppercase">
                Live Now ({liveNow.length})
              </p>
              <div className="flex-1 h-px bg-emerald-500/20" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {liveNow.map((b) => (
                <AppointmentCard
                  key={b.id}
                  booking={b}
                  mode="interviewee"
                  userPlan={userPlan}
                />
              ))}
            </div>
          </div>
        )}

        {scheduled.length > 0 && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <p className="text-xs font-semibold text-stone-500 tracking-widest uppercase">
                Upcoming ({scheduled.length})
              </p>
              <div className="flex-1 h-px bg-white/5" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {scheduled.map((b) => (
                <AppointmentCard
                  key={b.id}
                  booking={b}
                  mode="interviewee"
                  userPlan={userPlan}
                />
              ))}
            </div>
          </div>
        )}

        {past.length > 0 && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <p className="text-xs font-semibold text-stone-500 tracking-widest uppercase">
                Past ({past.length})
              </p>
              <div className="flex-1 h-px bg-white/5" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {past.map((b) => (
                <AppointmentCard
                  key={b.id}
                  booking={b}
                  mode="interviewee"
                  isPast={true}
                  userPlan={userPlan}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
