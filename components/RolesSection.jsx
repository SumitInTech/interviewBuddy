"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SectionHeading, SectionLabel } from "@/components/reusables";
import { ArrowRight, Check } from "lucide-react";

const PERSPECTIVES = {
  candidate: {
    badge: "For Candidates",
    headline: "Practice like it's the real onsite.",
    summary:
      "Stop guessing what senior engineers grade for. Book 1:1 mock rounds with verified interviewers or warm up 24/7 in the AI Practice Studio.",
    steps: [
      {
        num: "01",
        title: "Browse by stack & reviews",
        desc: "Filter experts by Frontend, Backend, DSA, or System Design and inspect verified candidate ratings.",
      },
      {
        num: "02",
        title: "Pick an appointment date",
        desc: "Choose any open 45-min slot across the next 7 days. Need to move it? Reschedule or cancel for a credit refund.",
      },
      {
        num: "03",
        title: "Code live & get scored",
        desc: "Collaborate in the synced Code Pad during HD video calls and review your Gemini AI feedback report after.",
      },
    ],
    ctaLabel: "Explore interviewers",
    ctaHref: "/explore",
    secondaryLabel: "Try AI Practice",
    secondaryHref: "/practice",
  },
  interviewer: {
    badge: "For Interviewers",
    headline: "Mentor engineers on your own schedule.",
    summary:
      "Open a daily time window once, set your own credit rate per session, and let InterviewBuddy handle scheduling, video rooms, and payouts.",
    steps: [
      {
        num: "01",
        title: "Set your rate & daily window",
        desc: "Define your credit rate (1–10 credits) and daily hours with a live 7-day preview of bookable slots.",
      },
      {
        num: "02",
        title: "Use the live AI Co-Pilot",
        desc: "Generate tailored questions and evaluation rubrics on demand inside the call room while coding live.",
      },
      {
        num: "03",
        title: "Earn & cash out anytime",
        desc: "Track completed sessions and withdraw earned credits via PayPal, Bank Transfer, or UPI.",
      },
    ],
    ctaLabel: "Start as an interviewer",
    ctaHref: "/onboarding",
    secondaryLabel: "Open dashboard",
    secondaryHref: "/dashboard",
  },
};

export default function RolesSection() {
  const [active, setActive] = useState("candidate");
  const current = PERSPECTIVES[active];

  return (
    <section className="relative z-10 pb-24 sm:pb-28 max-w-5xl mx-auto px-6">
      <div className="text-center mb-12">
        <SectionLabel>Who it&apos;s for</SectionLabel>
        <SectionHeading gray="Built for both sides" gold="of the table" />
      </div>

      {/* Role toggle */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex rounded-full border border-white/10 bg-[#0d0d10] p-1">
          {[
            ["candidate", "Candidate experience"],
            ["interviewer", "Interviewer experience"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActive(key)}
              className={`px-5 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                active === key
                  ? "bg-amber-400 text-[#0a0a0b] shadow-sm"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive panel */}
      <div className="rounded-3xl border border-white/10 bg-[#0b0b0e] p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 flex flex-col gap-5">
          <span className="inline-block w-fit text-[11px] font-semibold tracking-widest uppercase text-amber-400 border border-amber-400/20 bg-amber-400/8 rounded-full px-3 py-1">
            {current.badge}
          </span>
          <h3 className="font-serif text-3xl leading-tight text-stone-100">
            {current.headline}
          </h3>
          <p className="text-sm text-stone-400 font-light leading-relaxed">
            {current.summary}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="gold" size="sm" asChild>
              <Link href={current.ctaHref} className="gap-1.5">
                {current.ctaLabel}
                <ArrowRight size={13} />
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={current.secondaryHref}>{current.secondaryLabel}</Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-3">
          {current.steps.map((step) => (
            <div
              key={step.num}
              className="rounded-2xl border border-white/8 bg-[#121216] p-5 flex items-start gap-4 hover:border-amber-400/20 transition-colors"
            >
              <span className="font-mono text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-lg px-2.5 py-1 shrink-0 mt-0.5">
                {step.num}
              </span>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-stone-100 flex items-center gap-1.5">
                  {step.title}
                  <Check size={12} className="text-amber-400/70" />
                </p>
                <p className="text-xs text-stone-400 font-light leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
