"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { SLOTS } from "@/lib/data";
import { SectionLabel, SectionHeading } from "@/components/reusables";
import {
  ArrowRight,
  BarChart3,
  Bot,
  CalendarCheck,
  Code2,
  MessageSquare,
  Mic,
  Monitor,
  Star,
  Video,
  Wallet,
  Zap,
} from "lucide-react";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

const PRACTICE_TRACKS = [
  {
    label: "Frontend",
    prompt: "How do you diagnose and eliminate unnecessary React re-renders in a large table?",
    score: "92/100",
  },
  {
    label: "System Design",
    prompt: "Design a real-time collaborative interview pad with low-latency conflict resolution.",
    score: "89/100",
  },
  {
    label: "DSA",
    prompt: "Find the kth largest element in an unsorted stream using O(k) memory.",
    score: "94/100",
  },
  {
    label: "Behavioral",
    prompt: "Tell me about a high-stakes production outage you resolved and what changed after.",
    score: "90/100",
  },
];

function AiPracticeCard() {
  const [selected, setSelected] = useState(0);
  const current = PRACTICE_TRACKS[selected];

  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/8 rounded-2xl p-7 md:p-8 h-full overflow-hidden hover:border-amber-400/20 transition-colors duration-300"
    >
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center justify-between mb-5">
          <span className="w-10 h-10 rounded-xl bg-amber-400/8 border border-amber-400/20 flex items-center justify-center">
            <Bot size={19} className="text-amber-400" />
          </span>
          <Link
            href="/practice"
            className="text-xs text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
          >
            Try AI Studio <ArrowRight size={12} />
          </Link>
        </div>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          24/7 AI Practice &amp; Live Co-Pilot
        </h3>
        <p className="text-sm text-stone-400 font-light leading-relaxed mb-5">
          Practice solo anytime with instant Gemini scoring and model answers, or
          use the AI question generator live during 1:1 sessions.
        </p>

        <div className="rounded-xl bg-[#111115] border border-white/6 p-4 flex flex-col gap-3 mt-auto">
          <div className="flex flex-wrap gap-1.5">
            {PRACTICE_TRACKS.map((t, idx) => (
              <button
                key={t.label}
                type="button"
                onClick={() => setSelected(idx)}
                className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                  selected === idx
                    ? "border-amber-400/40 bg-amber-400/12 text-amber-300"
                    : "border-white/8 text-stone-500 hover:text-stone-300"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-stone-300 leading-relaxed min-h-9">
            &ldquo;{current.prompt}&rdquo;
          </p>

          <div className="flex items-center justify-between pt-2 border-t border-white/6 text-[11px]">
            <span className="text-stone-500 inline-flex items-center gap-1">
              <Zap size={11} className="text-amber-400" />
              Instant rubric feedback
            </span>
            <span className="font-mono text-emerald-400">{current.score}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function CreditSystemCard() {
  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/8 rounded-2xl p-7 md:p-8 h-full overflow-hidden hover:border-amber-400/20 transition-colors duration-300"
    >
      <div className="relative z-10 flex flex-col h-full">
        <span className="w-10 h-10 rounded-xl bg-amber-400/8 border border-amber-400/20 flex items-center justify-center mb-5">
          <Wallet size={19} className="text-amber-400" />
        </span>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          Credits, Refunds &amp; Payouts
        </h3>
        <p className="text-sm text-stone-400 font-light leading-relaxed mb-5">
          Every booking, cancellation refund, and interviewer payout is tracked in
          a transparent credit ledger.
        </p>

        <div className="rounded-xl bg-[#111115] border border-white/6 p-4 flex flex-col gap-2.5 mt-auto">
          {[
            { label: "Starter Plan Upgrade", amount: "+5 cr", cls: "text-emerald-400" },
            { label: "Mock Session Booked", amount: "−1 cr", cls: "text-amber-400" },
            { label: "Cancelled Slot Refund", amount: "+1 cr", cls: "text-blue-400" },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#16161b] border border-white/4"
            >
              <span className="text-stone-300">{row.label}</span>
              <span className={`font-mono font-medium ${row.cls}`}>
                {row.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function VideoAndCodeCard() {
  const [mode, setMode] = useState("code");

  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/8 rounded-2xl p-7 h-full overflow-hidden hover:border-amber-400/20 transition-colors duration-300"
    >
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center justify-between mb-5">
          <span className="w-10 h-10 rounded-xl bg-amber-400/8 border border-amber-400/20 flex items-center justify-center">
            <Video size={19} className="text-amber-400" />
          </span>
          <div className="flex rounded-lg border border-white/10 p-0.5 bg-[#111115]">
            {[
              ["code", "Code Pad"],
              ["video", "Video"],
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMode(k)}
                className={`text-[10px] px-2 py-1 rounded-md cursor-pointer ${
                  mode === k
                    ? "bg-amber-400/15 text-amber-300"
                    : "text-stone-500"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          HD Video &amp; Live Code Pad
        </h3>
        <p className="text-sm text-stone-400 font-light leading-relaxed mb-5">
          Stream 1080p calls with screen sharing, cloud recording, and a synced
          multi-language code editor built right into the call room.
        </p>

        <div className="rounded-xl bg-[#111115] border border-white/6 p-4 mt-auto">
          {mode === "code" ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-[10px] text-stone-500">
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Code2 size={11} /> TypeScript
                </span>
                <span className="text-emerald-400">● Live synced</span>
              </div>
              <pre className="text-[11px] font-mono text-stone-300 leading-relaxed overflow-hidden">
                {`function maxProfit(prices) {\n  let min = Infinity, best = 0;\n  for (const p of prices) ...`}
              </pre>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-3 py-3">
              <div className="w-9 h-9 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
                <Mic size={14} className="text-amber-400" />
              </div>
              <div className="w-12 h-12 rounded-full bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
                <Monitor size={17} className="text-amber-400" />
              </div>
              <span className="text-[11px] text-stone-400">
                Recording · 1080p
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

const CHAT_MESSAGES = [
  { from: "you", text: "Shared the system diagram in chat." },
  { from: "them", text: "Got it — let's jump into the Code Pad." },
  { from: "you", text: "Ready whenever you are!" },
];

function PersistentChatCard() {
  const [visibleMsg, setVisibleMsg] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleMsg((prev) => (prev + 1) % CHAT_MESSAGES.length);
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/8 rounded-2xl p-7 h-full overflow-hidden hover:border-amber-400/20 transition-colors duration-300"
    >
      <div className="relative z-10 flex flex-col h-full">
        <span className="w-10 h-10 rounded-xl bg-amber-400/8 border border-amber-400/20 flex items-center justify-center mb-5">
          <MessageSquare size={19} className="text-amber-400" />
        </span>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          Persistent Session Chat
        </h3>
        <p className="text-sm text-stone-400 font-light leading-relaxed mb-5">
          Message before and after the interview. Share prep links, notes, and
          follow-up questions in one thread.
        </p>

        <div className="rounded-xl bg-[#111115] border border-white/6 p-3.5 space-y-2 mt-auto">
          {CHAT_MESSAGES.map((msg, i) => (
            <div
              key={i}
              className={`flex transition-opacity duration-300 ${
                i <= visibleMsg ? "opacity-100" : "opacity-30"
              } ${msg.from === "you" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] px-3 py-1.5 rounded-xl text-[11px] ${
                  msg.from === "you"
                    ? "bg-amber-400/10 border border-amber-400/20 text-amber-200"
                    : "bg-white/4 border border-white/8 text-stone-300"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function VerifiedReviewsCard() {
  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/8 rounded-2xl p-7 h-full overflow-hidden hover:border-amber-400/20 transition-colors duration-300"
    >
      <div className="relative z-10 flex flex-col h-full">
        <span className="w-10 h-10 rounded-xl bg-amber-400/8 border border-amber-400/20 flex items-center justify-center mb-5">
          <Star size={19} className="text-amber-400" />
        </span>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          Verified Reviews &amp; Role Switch
        </h3>
        <p className="text-sm text-stone-400 font-light leading-relaxed mb-5">
          Switch seamlessly between Candidate and Interviewer modes anytime, with
          verified post-session star ratings on every profile.
        </p>

        <div className="rounded-xl bg-[#111115] border border-white/6 p-4 flex flex-col gap-2.5 mt-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={12}
                  className="fill-amber-400 text-amber-400"
                />
              ))}
            </div>
            <span className="text-[11px] font-mono text-amber-300">
              4.9 / 5.0
            </span>
          </div>
          <p className="text-[11px] text-stone-400 italic leading-relaxed">
            &ldquo;Spot-on L5 system design pacing and actionable notes.&rdquo;
          </p>
        </div>
      </div>
    </motion.div>
  );
}

const FEEDBACK_BARS = [
  { label: "Technical", score: 92 },
  { label: "Communication", score: 85 },
  { label: "Problem Solving", score: 78 },
  { label: "Code Quality", score: 88 },
];

function AiFeedbackCard() {
  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/8 rounded-2xl p-7 md:p-8 h-full overflow-hidden hover:border-amber-400/20 transition-colors duration-300"
    >
      <div className="relative z-10 flex flex-col h-full">
        <span className="w-10 h-10 rounded-xl bg-amber-400/8 border border-amber-400/20 flex items-center justify-center mb-5">
          <BarChart3 size={19} className="text-amber-400" />
        </span>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          AI Feedback Reports
        </h3>
        <p className="text-sm text-stone-400 font-light leading-relaxed mb-5">
          Automatic call transcription feeds Gemini post-session analysis with
          strengths, gaps, and hire signal.
        </p>

        <div className="rounded-xl bg-[#111115] border border-white/6 p-4 space-y-2.5 mt-auto">
          {FEEDBACK_BARS.map((bar) => (
            <div key={bar.label} className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-stone-400">{bar.label}</span>
                <span className="font-mono text-amber-300">{bar.score}/100</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-linear-to-r from-amber-400 to-amber-500"
                  style={{ width: `${bar.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function SchedulingCard() {
  const [picked, setPicked] = useState(0);

  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/8 rounded-2xl p-7 md:p-8 h-full overflow-hidden hover:border-amber-400/20 transition-colors duration-300"
    >
      <div className="relative z-10 flex flex-col h-full">
        <span className="w-10 h-10 rounded-xl bg-amber-400/8 border border-amber-400/20 flex items-center justify-center mb-5">
          <CalendarCheck size={19} className="text-amber-400" />
        </span>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          7-Day Appointment Dates &amp; Rescheduling
        </h3>
        <p className="text-sm text-stone-400 font-light leading-relaxed mb-5">
          Interviewers open a daily window once. Candidates pick any open date
          across the next 7 days—and can reschedule or cancel for a credit refund.
        </p>

        <div className="rounded-xl bg-[#111115] border border-white/6 p-4 mt-auto">
          <div className="grid grid-cols-2 gap-2">
            {SLOTS.slice(0, 4).map((slot, i) => {
              const active = picked === i;
              return (
                <button
                  key={slot.label}
                  type="button"
                  onClick={() => setPicked(i)}
                  className={`text-center text-[11px] px-2.5 py-2.5 rounded-lg border transition-all cursor-pointer ${
                    active
                      ? "border-amber-400/50 bg-amber-400/15 text-amber-200 font-medium"
                      : "border-white/8 bg-[#16161b] text-stone-400 hover:border-white/20"
                  }`}
                >
                  {slot.label.replace(" ✓", "")}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-center text-[11px] text-stone-400">
            Selected:{" "}
            <span className="text-amber-300 font-medium">
              {SLOTS[picked]?.label.replace(" ✓", "")}
            </span>{" "}
            · 45-min video room
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function FeaturesSection() {
  return (
    <section className="relative z-10 py-24 sm:py-28 max-w-5xl mx-auto px-6">
      <div className="text-center mb-16">
        <SectionLabel>Platform</SectionLabel>
        <SectionHeading
          gray="Everything you need,"
          gold="built for real prep"
        />
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        className="grid grid-cols-12 gap-4"
      >
        <div className="col-span-12 md:col-span-7">
          <AiPracticeCard />
        </div>
        <div className="col-span-12 md:col-span-5">
          <CreditSystemCard />
        </div>

        <div className="col-span-12 md:col-span-4">
          <VideoAndCodeCard />
        </div>
        <div className="col-span-12 md:col-span-4">
          <PersistentChatCard />
        </div>
        <div className="col-span-12 md:col-span-4">
          <VerifiedReviewsCard />
        </div>

        <div className="col-span-12 md:col-span-6">
          <AiFeedbackCard />
        </div>
        <div className="col-span-12 md:col-span-6">
          <SchedulingCard />
        </div>
      </motion.div>
    </section>
  );
}
