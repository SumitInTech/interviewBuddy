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
  Star,
} from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { formatDate } from "@/lib/helpers";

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
      className="group relative bg-[#0a0a0c] border border-white/6 rounded-2xl overflow-hidden"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/40 to-transparent" />

      <div className="p-8 md:p-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center shrink-0 group-hover:bg-amber-400/15 group-hover:border-amber-400/30 transition-all duration-300">
            <Quote size={18} className="text-amber-400" />
          </div>
          <div>
            <SectionLabel>About</SectionLabel>
          </div>
        </div>

        <div className="relative pl-5 border-l-2 border-amber-400/20 group-hover:border-amber-400/40 transition-colors duration-300">
          <p className="text-[15px] text-stone-300 font-light leading-[1.8] tracking-wide">
            {bio}
          </p>
        </div>

        <div className="absolute bottom-0 inset-x-0 h-24 bg-linear-to-t from-amber-400/2 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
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
      className="relative bg-[#0a0a0c] border border-white/6 rounded-2xl overflow-hidden"
    >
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
              className="group/chip relative text-sm font-medium px-5 py-2.5 rounded-full border border-amber-400/15 bg-amber-400/4 text-amber-400/90 cursor-default transition-all duration-300 hover:border-amber-400/35 hover:bg-amber-400/8 hover:text-amber-300 hover:shadow-[0_0_20px_rgba(251,191,36,0.06)]"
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
      className="relative bg-[#0a0a0c] border border-white/6 rounded-2xl overflow-hidden"
    >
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
                className="group/item relative flex items-start gap-4 p-4 rounded-xl border border-transparent hover:border-white/4 hover:bg-white/2 transition-all duration-300"
              >
                <span className="mt-0.5 w-11 h-11 shrink-0 rounded-xl bg-amber-400/7 border border-amber-400/15 flex items-center justify-center group-hover/item:bg-amber-400/12 group-hover/item:border-amber-400/25 transition-all duration-300">
                  {IconComp ? (
                    <IconComp size={18} className="text-amber-400/80 group-hover/item:text-amber-400 transition-colors duration-300" />
                  ) : (
                    <span className="text-lg">{icon}</span>
                  )}
                </span>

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

export function ReviewsSection({ reviews = [], avgRating = null }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }}
      className="relative bg-[#0a0a0c] border border-white/6 rounded-2xl overflow-hidden"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/40 to-transparent" />

      <div className="p-8 md:p-10">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <SectionLabel>Verified Reviews</SectionLabel>
            <p className="text-sm text-stone-500 font-light mt-1">
              {reviews.length === 0
                ? "No candidate reviews yet."
                : `${reviews.length} verified session review${
                    reviews.length === 1 ? "" : "s"
                  }`}
            </p>
          </div>
          {avgRating && (
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3.5 py-2">
              <Star size={14} className="fill-amber-400 text-amber-400" />
              <span className="font-serif text-lg text-amber-300">
                {avgRating}
              </span>
              <span className="text-xs text-stone-500">/ 5</span>
            </div>
          )}
        </div>

        {reviews.length > 0 && (
          <div className="flex flex-col gap-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-white/6 bg-[#111114] p-4 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="w-7 h-7 border border-white/10">
                      <AvatarImage src={rev.reviewerImage} />
                      <AvatarFallback className="text-xs bg-amber-400/10 text-amber-400">
                        {rev.reviewerName?.[0] ?? "C"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs font-medium text-stone-200">
                      {rev.reviewerName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        size={11}
                        className="fill-amber-400 text-amber-400"
                      />
                    ))}
                    <span className="text-[10px] text-stone-600 ml-2">
                      {formatDate(rev.createdAt)}
                    </span>
                  </div>
                </div>
                {rev.comment && (
                  <p className="text-xs text-stone-400 font-light leading-relaxed">
                    {rev.comment}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
