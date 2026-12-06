"use client";

import Link from "next/link";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import AvailabilitySection from "./AvailabilitySection";
import AppointmentsSection from "./AppointmentsSection";
import EarningsSection from "./EarningsSection";
import ProfileSection from "./ProfileSection";
import { formatDate, formatTime } from "@/lib/helpers";
import {
  CalendarClock,
  ClipboardList,
  Clock,
  UserCog,
  Video,
  Wallet,
} from "lucide-react";

export default function DashboardTabs({
  dbUser,
  availability,
  appointments,
  stats,
  withdrawalHistory,
}) {
  const upcomingOrLive = appointments.filter((a) => a.status === "SCHEDULED");
  const nextSession = upcomingOrLive[upcomingOrLive.length - 1] ?? null;

  const [tab, setTab] = useState(
    upcomingOrLive.length > 0 ? "appointments" : "earnings"
  );
  const hasAvailability = Array.isArray(availability)
    ? availability.length > 0
    : !!availability;

  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-8 py-10 flex flex-col gap-6">
      {nextSession && (
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/7 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center shrink-0 mt-0.5">
              <Video size={17} className="text-emerald-400" />
            </span>
            <div>
              <p className="text-sm font-medium text-stone-100">
                Scheduled session with{" "}
                <span className="text-emerald-300">
                  {nextSession.interviewee?.name ?? "Candidate"}
                </span>
              </p>
              <p className="text-xs text-stone-400 mt-0.5">
                {formatDate(nextSession.startTime)} ·{" "}
                {formatTime(nextSession.startTime)} –{" "}
                {formatTime(nextSession.endTime)}
              </p>
            </div>
          </div>
          {nextSession.streamCallId && (
            <Button variant="gold" size="sm" className="gap-1.5 shrink-0" asChild>
              <Link href={`/call/${nextSession.streamCallId}`}>
                <Video size={13} />
                Join &amp; Host Call →
              </Link>
            </Button>
          )}
        </div>
      )}

      {!hasAvailability && (
        <div className="rounded-2xl border border-amber-400/25 bg-amber-400/7 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/25 flex items-center justify-center shrink-0 mt-0.5">
              <CalendarClock size={17} className="text-amber-400" />
            </span>
            <div>
              <p className="text-sm font-medium text-stone-100">
                Open your appointment dates
              </p>
              <p className="text-xs text-stone-400 mt-0.5">
                Candidates won&apos;t see bookable dates on your profile until
                you set your daily availability window.
              </p>
            </div>
          </div>
          <Button
            variant="gold"
            size="sm"
            onClick={() => setTab("availability")}
            className="cursor-pointer shrink-0"
          >
            Set availability →
          </Button>
        </div>
      )}

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-[#0f0f11] border border-white/10 mb-8 w-full flex-wrap h-auto p-1">
          <TabsTrigger value="earnings" className="p-3 sm:p-4 flex-1">
            <Wallet size={16} className="text-amber-400" /> Earnings
          </TabsTrigger>
          <TabsTrigger value="appointments" className="p-3 sm:p-4 flex-1">
            <ClipboardList size={18} className="text-amber-400" /> Appointments
          </TabsTrigger>
          <TabsTrigger value="availability" className="p-3 sm:p-4 flex-1">
            <Clock size={18} className="text-amber-400" /> Availability
          </TabsTrigger>
          <TabsTrigger value="profile" className="p-3 sm:p-4 flex-1">
            <UserCog size={18} className="text-amber-400" /> Profile &amp; Rate
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appointments">
          <AppointmentsSection
            appointments={appointments}
            userPlan={dbUser.currentPlan}
          />
        </TabsContent>

        <TabsContent value="availability">
          <AvailabilitySection initial={availability} />
        </TabsContent>

        <TabsContent value="earnings">
          <EarningsSection stats={stats} history={withdrawalHistory} />
        </TabsContent>

        <TabsContent value="profile">
          <ProfileSection user={dbUser} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
