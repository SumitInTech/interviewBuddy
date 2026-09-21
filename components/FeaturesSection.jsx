"use client";

import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { AI_TAGS, SLOTS } from "@/lib/data";
import {
  SectionLabel,
  SectionHeading,
} from "@/components/reusables";
import {
  Bot,
  Wallet,
  Video,
  MessageSquare,
  Shield,
  BarChart3,
  CalendarCheck,
  Sparkles,
  Mic,
  Monitor,
  Circle,
  CheckCircle2,
  Zap,
  ArrowRight,
  Play,
} from "lucide-react";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

function AiQuestionGeneratorCard() {
  const [activeTag, setActiveTag] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTag((prev) => (prev + 1) % AI_TAGS.length);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/[0.06] rounded-2xl p-8 md:p-9 h-full overflow-hidden hover:border-amber-400/15 transition-colors duration-500"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/30 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-br from-amber-400/[0.03] via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full">
        <span className="w-11 h-11 rounded-xl bg-amber-400/[0.07] border border-amber-400/15 flex items-center justify-center mb-5">
          <Bot size={20} className="text-amber-400/80" />
        </span>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          AI Question Generator
        </h3>
        <p className="text-sm text-stone-500 leading-relaxed mb-6">
          Interviewers get a live AI co-pilot generating role-specific questions
          on demand — system design, behavioural, DSA — all tailored to the
          candidate&apos;s level.
        </p>

        {/* Animated typing mock */}
        <div className="rounded-xl bg-[#111114] border border-white/[0.04] p-4 overflow-hidden">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={12} className="text-amber-400/60" />
            <span className="text-[10px] text-stone-600 uppercase tracking-wider font-medium">
              Live Generation
            </span>
          </div>
          <div className="space-y-2">
            {AI_TAGS.map((tag, i) => (
              <motion.div
                key={tag.label}
                initial={{ opacity: 0.3, x: -6 }}
                animate={{
                  opacity: i === activeTag ? 1 : 0.35,
                  x: 0,
                  scale: i === activeTag ? 1.02 : 1,
                }}
                transition={{ duration: 0.4 }}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all duration-300 ${
                  i === activeTag
                    ? "bg-amber-400/[0.08] border border-amber-400/20"
                    : "border border-transparent"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    i === activeTag ? "bg-amber-400" : "bg-stone-700"
                  }`}
                />
                <span
                  className={`text-xs font-medium ${
                    i === activeTag ? "text-amber-300" : "text-stone-600"
                  }`}
                >
                  {tag.label}
                </span>
                {i === activeTag && (
                  <motion.span
                    initial={{ width: 0 }}
                    animate={{ width: "auto" }}
                    className="ml-auto"
                  >
                    <Zap size={10} className="text-amber-400" />
                  </motion.span>
                )}
              </motion.div>
            ))}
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
      className="group relative bg-[#0a0a0c] border border-white/[0.06] rounded-2xl p-8 md:p-9 h-full overflow-hidden hover:border-amber-400/15 transition-colors duration-500"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/30 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-br from-amber-400/[0.03] via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full">
        <span className="w-11 h-11 rounded-xl bg-amber-400/[0.07] border border-amber-400/15 flex items-center justify-center mb-5">
          <Wallet size={20} className="text-amber-400/80" />
        </span>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          Credit System
        </h3>
        <p className="text-sm text-stone-500 leading-relaxed mb-6">
          Subscribe for monthly credits. Book sessions. Interviewers earn and
          withdraw any time.
        </p>

        {/* Balance card mock */}
        <div className="rounded-xl bg-[#111114] border border-white/[0.04] p-5">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-[10px] text-stone-600 uppercase tracking-wider mb-1">
                Balance
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif text-3xl leading-none bg-linear-to-br from-amber-300 to-amber-500 bg-clip-text text-transparent">
                  28
                </span>
                <span className="text-[10px] text-stone-600">credits</span>
              </div>
            </div>
            <span className="text-[10px] px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 font-medium">
              +10 this month
            </span>
          </div>
          <div className="h-px bg-white/[0.04] mb-3" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Circle size={6} className="text-amber-400 fill-amber-400" />
              <span className="text-[10px] text-stone-600">1 credit = 1 session</span>
            </div>
            <ArrowRight size={10} className="text-stone-700" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function VideoCallsCard() {
  const [recording, setRecording] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setRecording((prev) => !prev);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/[0.06] rounded-2xl p-8 md:p-9 h-full overflow-hidden hover:border-amber-400/15 transition-colors duration-500"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/30 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-br from-amber-400/[0.03] via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full">
        <span className="w-11 h-11 rounded-xl bg-amber-400/[0.07] border border-amber-400/15 flex items-center justify-center mb-5">
          <Video size={20} className="text-amber-400/80" />
        </span>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          HD Video Calls
        </h3>
        <p className="text-sm text-stone-500 leading-relaxed mb-6">
          Powered by Stream. Screen sharing, recording, and instant playback
          links — all built in.
        </p>

        {/* Video call mock */}
        <div className="rounded-xl bg-[#111114] border border-white/[0.04] overflow-hidden">
          <div className="h-28 bg-[#0d0d10] flex items-center justify-center relative">
            <div className="absolute inset-0 bg-linear-to-br from-amber-400/[0.03] to-transparent" />
            <div className="relative flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
                <Mic size={14} className="text-amber-400" />
              </div>
              <div className="w-14 h-14 rounded-full bg-amber-400/15 border-2 border-amber-400/30 flex items-center justify-center">
                <Monitor size={18} className="text-amber-400" />
              </div>
              <div className="w-10 h-10 rounded-full bg-red-500/15 border border-red-500/25 flex items-center justify-center">
                <span className="w-3 h-3 rounded-full bg-red-500" />
              </div>
            </div>
          </div>
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                {recording && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    recording ? "bg-red-500" : "bg-green-500"
                  }`}
                />
              </span>
              <span className="text-[10px] text-stone-600">
                {recording ? "Recording..." : "HD • 1080p"}
              </span>
            </div>
            <span className="text-[10px] text-stone-700">32:14</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function PersistentChatCard() {
  const [visibleMsg, setVisibleMsg] = useState(0);
  const messages = [
    { from: "you", text: "Hey! Ready for the session?" },
    { from: "them", text: "Yes, let me share my screen." },
    { from: "you", text: "Great, I'll start the timer." },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleMsg((prev) => (prev + 1) % messages.length);
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/[0.06] rounded-2xl p-8 md:p-9 h-full overflow-hidden hover:border-amber-400/15 transition-colors duration-500"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/30 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-br from-amber-400/[0.03] via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full">
        <span className="w-11 h-11 rounded-xl bg-amber-400/[0.07] border border-amber-400/15 flex items-center justify-center mb-5">
          <MessageSquare size={20} className="text-amber-400/80" />
        </span>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          Persistent Chat
        </h3>
        <p className="text-sm text-stone-500 leading-relaxed mb-6">
          Message your interviewer before and after the call. Share resources,
          prep notes, and follow-ups in one thread.
        </p>

        {/* Chat mock */}
        <div className="rounded-xl bg-[#111114] border border-white/[0.04] p-4 space-y-2.5">
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{
                opacity: i <= visibleMsg ? 1 : 0,
                y: i <= visibleMsg ? 0 : 6,
              }}
              transition={{ duration: 0.3 }}
              className={`flex ${msg.from === "you" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] px-3 py-2 rounded-xl text-[11px] ${
                  msg.from === "you"
                    ? "bg-amber-400/10 border border-amber-400/15 text-amber-200/80"
                    : "bg-white/[0.03] border border-white/[0.06] text-stone-400"
                }`}
              >
                {msg.text}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function SecurityCard() {
  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/[0.06] rounded-2xl p-8 md:p-9 h-full overflow-hidden hover:border-amber-400/15 transition-colors duration-500"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/30 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-br from-amber-400/[0.03] via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full">
        <span className="w-11 h-11 rounded-xl bg-amber-400/[0.07] border border-amber-400/15 flex items-center justify-center mb-5">
          <Shield size={20} className="text-amber-400/80" />
        </span>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          Security by Arcjet
        </h3>
        <p className="text-sm text-stone-500 leading-relaxed mb-6">
          Bot protection, rate limiting, and abuse prevention baked into every
          API route.
        </p>

        {/* Security status mock */}
        <div className="rounded-xl bg-[#111114] border border-white/[0.04] p-4 space-y-2.5">
          {[
            { label: "Rate Limiting", status: "Active", ok: true },
            { label: "Bot Detection", status: "Active", ok: true },
            { label: "Abuse Prevention", status: "Active", ok: true },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.15 }}
              className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.015]"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 size={12} className="text-green-400" />
                <span className="text-[11px] text-stone-400">{item.label}</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-green-500/10 text-green-400 font-medium">
                {item.status}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function AiFeedbackCard() {
  const [activeBar, setActiveBar] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveBar((prev) => (prev + 1) % 5);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  const bars = [
    { label: "Technical", w: "w-full", score: 92 },
    { label: "Communication", w: "w-[85%]", score: 85 },
    { label: "Problem Solving", w: "w-[78%]", score: 78 },
    { label: "Code Quality", w: "w-[88%]", score: 88 },
    { label: "Confidence", w: "w-[70%]", score: 70 },
  ];

  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/[0.06] rounded-2xl p-8 md:p-9 h-full overflow-hidden hover:border-amber-400/15 transition-colors duration-500"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/30 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-br from-amber-400/[0.03] via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full">
        <span className="w-11 h-11 rounded-xl bg-amber-400/[0.07] border border-amber-400/15 flex items-center justify-center mb-5">
          <BarChart3 size={20} className="text-amber-400/80" />
        </span>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          AI Feedback Reports
        </h3>
        <p className="text-sm text-stone-500 leading-relaxed mb-6">
          Post-interview analysis by Gemini with actionable insights.
        </p>

        {/* Score bars mock */}
        <div className="rounded-xl bg-[#111114] border border-white/[0.04] p-4 space-y-3">
          {bars.map((bar, i) => (
            <div key={bar.label} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-stone-600">{bar.label}</span>
                <span
                  className={`text-[10px] font-mono font-medium ${
                    i === activeBar ? "text-amber-400" : "text-stone-600"
                  }`}
                >
                  {bar.score}/100
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/[0.04] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: bar.w.replace("w-", "").replace("%", "") + "%" }}
                  transition={{ duration: 0.8, delay: 0.2 + i * 0.1 }}
                  className={`h-full rounded-full ${
                    i === activeBar
                      ? "bg-linear-to-r from-amber-400 to-amber-500"
                      : "bg-white/[0.08]"
                  }`}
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
  return (
    <motion.div
      variants={item}
      className="group relative bg-[#0a0a0c] border border-white/[0.06] rounded-2xl p-8 md:p-9 h-full overflow-hidden hover:border-amber-400/15 transition-colors duration-500"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/30 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-br from-amber-400/[0.03] via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full">
        <span className="w-11 h-11 rounded-xl bg-amber-400/[0.07] border border-amber-400/15 flex items-center justify-center mb-5">
          <CalendarCheck size={20} className="text-amber-400/80" />
        </span>

        <h3 className="font-serif text-xl tracking-tight mb-2 text-stone-100">
          Slot-based Scheduling
        </h3>
        <p className="text-sm text-stone-500 leading-relaxed mb-6">
          Interviewers set availability once. Interviewees pick from open slots
          and confirm with one click — no back-and-forth needed.
        </p>

        {/* Slot grid mock */}
        <div className="rounded-xl bg-[#111114] border border-white/[0.04] p-4">
          <div className="grid grid-cols-2 gap-2">
            {SLOTS.map((slot, i) => (
              <motion.div
                key={slot.label}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className={`text-center text-[11px] px-2 py-2.5 rounded-lg border transition-all duration-300 ${
                  slot.cls
                }`}
              >
                {slot.label}
              </motion.div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-center gap-1.5">
            <Play size={8} className="text-amber-400/50" />
            <span className="text-[9px] text-stone-700">
              Pick a slot • One-click confirm
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function FeaturesSection() {
  return (
    <section className="relative z-10 py-28 max-w-5xl mx-auto px-6">
      <div className="text-center mb-16">
        <SectionLabel>Features</SectionLabel>
        <SectionHeading
          gray="Everything you need,"
          gold="nothing you don't"
        />
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        className="grid grid-cols-12 gap-4"
      >
        {/* Row 1 */}
        <div className="col-span-12 md:col-span-7">
          <AiQuestionGeneratorCard />
        </div>
        <div className="col-span-12 md:col-span-5">
          <CreditSystemCard />
        </div>

        {/* Row 2 */}
        <div className="col-span-12 md:col-span-4">
          <VideoCallsCard />
        </div>
        <div className="col-span-12 md:col-span-4">
          <PersistentChatCard />
        </div>
        <div className="col-span-12 md:col-span-4">
          <SecurityCard />
        </div>

        {/* Row 3 */}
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
