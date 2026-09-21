"use client";

import { motion } from "motion/react";
import { SectionLabel } from "@/components/reusables";
import { CATEGORY_LABEL, EXPECT_ITEMS } from "@/lib/data";
import {
  Sparkles,
  ArrowRight,
  Quote,
  Video,
  Bot,
  MessageSquare,
  BarChart3,
  Film,
} from "lucide-react";

const ICON_MAP = {
  "🎥": Video,
  "🤖": Bot,
  "💬": MessageSquare,
  "📊": BarChart3,
  "📹": Film,
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

export function AboutSection({ bio }) {
  if (!bio) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="group relative bg-[#0a0a0c] border border-white/[0.06] rounded-2xl overflow-hidden"
    >
      {/* Top golden accent line */}
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/40 to-transparent" />

      <div className="p-8 md:p-10">
        {/* Header row */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center shrink-0 group-hover:bg-amber-400/15 group-hover:border-amber-400/30 transition-all duration-300">
            <Quote size={18} className="text-amber-400" />
          </div>
          <div>
            <SectionLabel>About</SectionLabel>
          </div>
        </div>

        {/* Bio text */}
        <div className="relative pl-5 border-l-2 border-amber-400/20 group-hover:border-amber-400/40 transition-colors duration-300">
          <p className="text-[15px] text-stone-300 font-light leading-[1.8] tracking-wide">
            {bio}
          </p>
        </div>

        {/* Subtle bottom glow on hover */}
        <div className="absolute bottom-0 inset-x-0 h-24 bg-linear-to-t from-amber-400/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      </div>
    </motion.div>
  );
}

export function SpecialtiesSection({ categories }) {
  if (!categories?.length) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
      className="relative bg-[#0a0a0c] border border-white/[0.06] rounded-2xl overflow-hidden"
    >
      {/* Top golden accent line */}
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/40 to-transparent" />

      <div className="p-8 md:p-10">
        <div className="mb-6">
          <SectionLabel>Specialties</SectionLabel>
          <p className="text-sm text-stone-500 font-light mt-1">
            Interview categories this expert covers.
          </p>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-wrap gap-3"
        >
          {categories.map((cat) => (
            <motion.span
              key={cat}
              variants={item}
              whileHover={{ scale: 1.04, y: -1 }}
              className="group/chip relative text-sm font-medium px-5 py-2.5 rounded-full border border-amber-400/15 bg-amber-400/[0.04] text-amber-400/90 cursor-default transition-all duration-300 hover:border-amber-400/35 hover:bg-amber-400/[0.08] hover:text-amber-300 hover:shadow-[0_0_20px_rgba(251,191,36,0.06)]"
            >
              <span className="relative z-10 flex items-center gap-2">
                <Sparkles size={12} className="opacity-0 group-hover/chip:opacity-100 transition-opacity duration-300" />
                {CATEGORY_LABEL[cat] ?? cat}
              </span>
            </motion.span>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}

export function WhatToExpectSection() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
      className="relative bg-[#0a0a0c] border border-white/[0.06] rounded-2xl overflow-hidden"
    >
      {/* Top golden accent line */}
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/40 to-transparent" />

      <div className="p-8 md:p-10">
        <div className="mb-8">
          <SectionLabel>What to expect</SectionLabel>
          <p className="text-sm text-stone-500 font-light mt-1">
            Every session on InterviewBuddy includes the following.
          </p>
        </div>

        <motion.ul
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-3"
        >
          {EXPECT_ITEMS.map(([icon, title, desc], i) => {
            const IconComp = ICON_MAP[icon];
            return (
              <motion.li
                key={title}
                variants={item}
                className="group/item relative flex items-start gap-4 p-4 rounded-xl border border-transparent hover:border-white/[0.04] hover:bg-white/[0.015] transition-all duration-300"
              >
                {/* Icon */}
                <span className="mt-0.5 w-11 h-11 shrink-0 rounded-xl bg-amber-400/[0.07] border border-amber-400/15 flex items-center justify-center group-hover/item:bg-amber-400/[0.12] group-hover/item:border-amber-400/25 transition-all duration-300">
                  {IconComp ? (
                    <IconComp size={18} className="text-amber-400/80 group-hover/item:text-amber-400 transition-colors duration-300" />
                  ) : (
                    <span className="text-lg">{icon}</span>
                  )}
                </span>

                {/* Text */}
                <div className="flex flex-col gap-1 pt-0.5">
                  <p className="text-sm font-medium text-stone-200 group-hover/item:text-stone-100 transition-colors duration-300 flex items-center gap-2">
                    {title}
                    <ArrowRight
                      size={12}
                      className="opacity-0 -translate-x-1 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all duration-300 text-amber-400/60"
                    />
                  </p>
                  <p className="text-xs text-stone-500 font-light leading-relaxed">
                    {desc}
                  </p>
                </div>

                {/* Subtle index number */}
                <span className="absolute right-4 top-4 text-[10px] font-mono text-stone-700/50 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </motion.li>
            );
          })}
        </motion.ul>
      </div>
    </motion.div>
  );
}
