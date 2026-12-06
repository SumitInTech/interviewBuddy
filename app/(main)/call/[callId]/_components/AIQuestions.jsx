"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Send,
  Sparkles,
} from "lucide-react";
import { CATEGORY_LABEL } from "@/lib/data";
import { generateInterviewQuestions } from "@/actions/aiQuestions";
import useFetch from "@/hooks/use-fetch";

const DIFFICULTIES = ["Junior", "Mid-Level", "Senior"];

export default function AIQuestionsPanel({ categories, onSendToChat }) {
  const [selectedCategory, setSelectedCategory] = useState(
    categories?.[0] ?? "FRONTEND"
  );
  const [difficulty, setDifficulty] = useState("Mid-Level");
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [sentIdx, setSentIdx] = useState(null);
  const [revealed, setRevealed] = useState({});

  const {
    data,
    loading,
    error,
    fn: generateFn,
  } = useFetch(generateInterviewQuestions);

  const questions = data?.questions ?? [];
  const apiError = data?.error || error?.message || null;

  const handleCopy = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // ignore
    }
  };

  const handleSend = async (text, idx) => {
    if (!onSendToChat) return;
    const ok = await onSendToChat(text);
    if (ok) {
      setSentIdx(idx);
      setTimeout(() => setSentIdx(null), 1800);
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
          Interview Topic
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(categories?.length
            ? categories
            : ["FRONTEND", "BACKEND", "DSA", "SYSTEM_DESIGN"]
          ).map((cat) => (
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
          ))}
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
            Preparing questions…
          </>
        ) : (
          <>
            <Sparkles size={13} />
            Generate {difficulty} Questions
          </>
        )}
      </Button>

      {apiError && (
        <div className="rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300 leading-relaxed">
          {apiError}
        </div>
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
                <p className="text-xs text-stone-100 font-medium leading-relaxed">
                  {i + 1}. {q.question}
                </p>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => toggleAnswer(i)}
                    className="inline-flex items-center gap-1 text-[11px] text-amber-400/85 hover:text-amber-300 cursor-pointer"
                  >
                    {isOpen ? <EyeOff size={11} /> : <Eye size={11} />}
                    {isOpen ? "Hide answer" : "View answer"}
                  </button>

                  <div className="flex items-center gap-1">
                    {onSendToChat && (
                      <button
                        type="button"
                        onClick={() => handleSend(q.question, i)}
                        title="Send question to session chat"
                        className="inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-amber-300 px-2 py-1 rounded-md hover:bg-white/5 cursor-pointer"
                      >
                        {sentIdx === i ? (
                          <>
                            <Check size={11} className="text-emerald-400" />
                            <span className="text-emerald-400">Sent</span>
                          </>
                        ) : (
                          <>
                            <Send size={11} />
                            <span>Ask in chat</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopy(q.question, i)}
                      title="Copy question"
                      className="text-stone-400 hover:text-amber-300 p-1 rounded-md hover:bg-white/5 cursor-pointer"
                    >
                      {copiedIdx === i ? (
                        <Check size={12} className="text-emerald-400" />
                      ) : (
                        <Copy size={12} />
                      )}
                    </button>
                  </div>
                </div>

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
        <div className="flex-1 flex flex-col items-center justify-center gap-2.5 text-center py-8">
          <span className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
            <HelpCircle size={17} className="text-amber-400" />
          </span>
          <p className="text-xs text-stone-400 max-w-xs leading-relaxed">
            Pick a topic and level above to generate interview questions with
            expected answers—then send any question straight into chat.
          </p>
        </div>
      )}
    </div>
  );
}
