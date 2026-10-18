import { currentUser } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { getInterviewerProfile } from "@/actions/booking";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { GrayTitle } from "@/components/reusables";
import SlotPicker from "./_components/SlotPicker";
import {
  AboutSection,
  SpecialtiesSection,
  WhatToExpectSection,
  ReviewsSection,
} from "./_components/EnhancedBody";
import { StarsBackgroundDemo } from "@/components/demo-components-backgrounds-stars";
import { ArrowLeft, Star } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function InterviewerProfilePage({ params }) {
  const { id } = await params;

  const user = await currentUser();
  if (!user) redirect("/");

  const dbUser = await db.user.findUnique({
    where: { clerkUserId: user.id },
    select: { role: true, credits: true, currentPlan: true },
  });

  if (!dbUser) redirect("/");
  if (dbUser.role === "UNASSIGNED") redirect("/onboarding");

  const interviewer = await getInterviewerProfile(id);

  if (!interviewer) notFound();

  return (
    <main className="min-h-screen bg-black">
      {/* ── Hero identity banner ── */}
      <section className="relative border-b border-white/8 overflow-hidden">
        <StarsBackgroundDemo />

        <div className="relative max-w-6xl mx-auto px-8 pt-20 pb-14 flex flex-col gap-8">
          <Link href="/explore">
            <Button variant="link" className="text-stone-500 cursor-pointer">
              <ArrowLeft size={13} />
              Back to explore
            </Button>
          </Link>

          <div className="flex items-start gap-8">
            <Avatar className="w-24 h-24 border-2 border-white/10 shrink-0 rounded-2xl">
              <AvatarImage
                src={interviewer.imageUrl}
                alt={interviewer.name}
                className="rounded-2xl"
              />
              <AvatarFallback className="rounded-2xl bg-amber-400/10 border border-amber-400/20 text-amber-400 text-3xl font-medium">
                {interviewer.name?.[0] ?? "?"}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-3 min-w-0 pt-1">
              <h1 className="font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.05] tracking-tight">
                <GrayTitle>{interviewer.name}</GrayTitle>
              </h1>

              {interviewer.title && interviewer.company && (
                <p className="text-base text-stone-400 font-light">
                  {interviewer.title}
                  <span className="text-stone-700 mx-2">·</span>
                  {interviewer.company}
                </p>
              )}

              <div className="flex items-center gap-2 flex-wrap mt-1">
                {interviewer.yearsExp && (
                  <Badge
                    variant="outline"
                    className="border-white/10 text-stone-400 text-xs px-3 py-1"
                  >
                    {interviewer.yearsExp}+ yrs experience
                  </Badge>
                )}
                <Badge
                  variant="outline"
                  className="border-amber-400/25 bg-amber-400/8 text-amber-400 text-xs px-3 py-1"
                >
                  {interviewer.creditRate ?? 10} credits / session
                </Badge>
                {interviewer.avgRating && (
                  <Badge
                    variant="outline"
                    className="border-amber-400/25 bg-amber-400/10 text-amber-300 text-xs px-3 py-1 gap-1"
                  >
                    <Star size={11} className="fill-amber-400 text-amber-400" />
                    {interviewer.avgRating} ({interviewer.reviewCount})
                  </Badge>
                )}
                {interviewer.availabilities?.[0] && (
                  <Badge
                    variant="outline"
                    className="border-green-500/20 bg-green-500/8 text-green-400 text-xs px-3 py-1"
                  >
                    🟢 Available
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Body ── */}
      <div className="max-w-6xl mx-auto px-8 py-12 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10 items-start">
        {/* ── LEFT ── */}
        <div className="flex flex-col gap-5 order-2 lg:order-1">
          <AboutSection bio={interviewer.bio} />
          <SpecialtiesSection categories={interviewer.categories} />
          <WhatToExpectSection />
          <ReviewsSection
            reviews={interviewer.reviews}
            avgRating={interviewer.avgRating}
          />
        </div>

        {/* ── RIGHT — sticky slot picker (desktop) ── */}
        <div className="order-1 lg:order-2 lg:sticky lg:top-20">
          <SlotPicker
            interviewer={interviewer}
            interviewerCredits={interviewer.creditRate ?? 10}
            userCredits={dbUser.credits}
            userPlan={dbUser.currentPlan}
          />
        </div>
      </div>
    </main>
  );
}
