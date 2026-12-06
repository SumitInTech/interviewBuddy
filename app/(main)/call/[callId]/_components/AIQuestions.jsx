"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, Copy, Check, Eye, EyeOff } from "lucide-react";
import { CATEGORY_LABEL } from "@/lib/data";
import { generateInterviewQuestions } from "@/actions/aiQuestions";
import useFetch from "@/hooks/use-fetch";

const DIFFICULTIES = ["Junior", "Mid-Level", "Senior"];

export default function AIQuestionsPanel({ categories }) {
  const [selectedCategory, setSelectedCategory] = useState(
    categories?.[0] ?? "FRONTEND"
  );
  const [difficulty, setDifficulty] = useState("Mid-Level");
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [revealed, setRevealed] = useState({});

  const {
    data,
    loading,
    error,
    fn: generateFn,
  } = useFetch(generateInterviewQuestions);

  const questions = data?.questions ?? [];

  const handleCopy = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // ignore
    }
  };

  const toggleAnswer = (idx) => {
    setRevealed((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Category selector */}
      <div className="flex flex-col gap-2">
        <p className="text-[10px] uppercase tracking-widest text-stone-500 font-semibold">
          Topic
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(categories?.length ? categories : ["FRONTEND", "BACKEND", "DSA"]).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                    : "border-white/10 text-stone-400 hover:border-white/20"
                }`}
              >
                {CATEGORY_LABEL[cat] ?? cat}
              </button>
            )
          )}
        </div>
      </div>

      {/* Difficulty */}
      <div className="flex items-center gap-1.5">
        {DIFFICULTIES.map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setDifficulty(lvl)}
            className={`flex-1 text-[11px] py-1.5 rounded-lg border transition-colors cursor-pointer ${
              difficulty === lvl
                ? "border-amber-400/35 bg-amber-400/10 text-amber-300"
                : "border-white/8 text-stone-500 hover:text-stone-300"
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      <Button
        variant="gold"
        size="sm"
        disabled={loading || !selectedCategory}
        onClick={() =>
          generateFn({ category: selectedCategory, difficulty })
        }
        className="w-full gap-2 cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 size={13} className="animate-spin" />
            Generating questions…
          </>
        ) : (
          <>
            <Sparkles size={13} />
            Generate {difficulty} questions
          </>
        )}
      </Button>

      {error && (
        <p className="text-xs text-red-400">{error?.message || error}</p>
      )}

      {/* Questions list */}
      {questions.length > 0 ? (
        <div className="flex flex-col gap-3">
          {questions.map((q, i) => {
            const isOpen = !!revealed[i];
            return (
              <div
                key={i}
                className="rounded-xl border border-white/8 bg-[#141418] p-4 flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs text-stone-100 font-medium leading-relaxed">
                    {i + 1}. {q.question}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopy(q.question, i)}
                    title="Copy question"
                    className="text-stone-500 hover:text-amber-300 p-1 shrink-0 cursor-pointer"
                  >
                    {copiedIdx === i ? (
                      <Check size={12} className="text-emerald-400" />
                    ) : (
                      <Copy size={12} />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleAnswer(i)}
                  className="self-start inline-flex items-center gap-1 text-[11px] text-amber-400/80 hover:text-amber-300 cursor-pointer"
                >
                  {isOpen ? <EyeOff size={11} /> : <Eye size={11} />}
                  {isOpen ? "Hide rubric" : "Show rubric"}
                </button>

                {isOpen && (
                  <p className="text-[11px] text-stone-400 font-light leading-relaxed border-t border-white/6 pt-2">
                    {q.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center py-8">
          <span className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
            <Sparkles size={16} className="text-amber-400" />
          </span>
          <p className="text-xs text-stone-500 max-w-xs leading-relaxed">
            Generate tailored interview prompts and grading rubrics live during
            your session.
          </p>
        </div>
      )}
    </div>
  );
}
