"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { GrayTitle } from "@/components/reusables";
import { CATEGORIES } from "@/lib/data";
import {
  evaluatePracticeAnswer,
  startPracticeSession,
} from "@/actions/practice";
import { toast } from "sonner";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Lightbulb,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Trophy,
} from "lucide-react";

const DIFFICULTIES = ["Junior", "Mid-Level", "Senior / Staff"];

export default function PracticeStudio() {
  const [category, setCategory] = useState("FRONTEND");
  const [difficulty, setDifficulty] = useState("Mid-Level");
  const [targetRole, setTargetRole] = useState("");

  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [results, setResults] = useState([]);
  const [seconds, setSeconds] = useState(0);

  const [starting, setStarting] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [listening, setListening] = useState(false);

  const inSession = questions.length > 0 && results.length < questions.length;
  const isFinished =
    questions.length > 0 && results.length === questions.length;

  useEffect(() => {
    if (!inSession) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [inSession]);

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleStart = async () => {
    setStarting(true);
    try {
      const res = await startPracticeSession({
        category,
        difficulty,
        targetRole,
      });
      if (res?.error) {
        toast.error(res.error);
        return;
      }
      setQuestions(res.questions || []);
      setCurrentIdx(0);
      setResults([]);
      setAnswer("");
      setShowHint(false);
      setSeconds(0);
    } catch (err) {
      toast.error(err?.message || "Failed to generate practice questions.");
    } finally {
      setStarting(false);
    }
  };

  const handleVoiceToggle = () => {
    const SpeechRecognition =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      toast.info("Voice dictation is supported in Chrome / Edge browsers.");
      return;
    }

    if (listening) {
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    setListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const handleSubmitAnswer = async () => {
    const currentQ = questions[currentIdx];
    if (!currentQ || evaluating) return;
    setEvaluating(true);
    try {
      const res = await evaluatePracticeAnswer({
        category,
        difficulty,
        question: currentQ.question,
        answer,
      });
      if (res?.error) {
        toast.error(res.error);
        return;
      }
      setResults((prev) => [
        ...prev,
        { question: currentQ.question, answer, evaluation: res.evaluation },
      ]);
      setAnswer("");
      setShowHint(false);
      if (currentIdx + 1 < questions.length) {
        setCurrentIdx((i) => i + 1);
      }
    } catch (err) {
      toast.error(err?.message || "Failed to evaluate answer.");
    } finally {
      setEvaluating(false);
    }
  };

  const avgScore =
    results.length > 0
      ? Math.round(
          results.reduce((s, r) => s + (r.evaluation?.score ?? 0), 0) /
            results.length
        )
      : 0;

  // ── Setup view ─────────────────────────────────────────────────────────────
  if (questions.length === 0) {
    return (
      <div className="bg-[#0f0f11] border border-white/10 rounded-2xl p-6 sm:p-10 flex flex-col gap-7">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center shrink-0">
              <Bot size={20} className="text-amber-400" />
            </span>
            <div>
              <h2 className="font-serif text-2xl">
                <GrayTitle>Configure your AI interview</GrayTitle>
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                3 tailored questions, live timer, hints, and instant Gemini scoring.
              </p>
            </div>
          </div>
          <Badge variant="gold">Free · Unlimited Demo</Badge>
        </div>

        <div className="flex flex-col gap-2.5">
          <Label className="text-xs text-stone-400">Interview track</Label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              if (!cat.value) return null;
              const active = category === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`text-xs px-4 py-2 rounded-lg border transition-all cursor-pointer ${
                    active
                      ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                      : "border-white/10 text-stone-400 hover:border-white/20"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2.5">
            <Label className="text-xs text-stone-400">Level</Label>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`text-xs px-3.5 py-2 rounded-lg border cursor-pointer ${
                    difficulty === lvl
                      ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                      : "border-white/10 text-stone-400 hover:border-white/20"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <Label className="text-xs text-stone-400">
              Target role / company (optional)
            </Label>
            <Input
              placeholder="e.g., Senior React Engineer at Stripe"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="bg-[#141417] border-white/10 text-stone-100"
            />
          </div>
        </div>

        <Button
          variant="gold"
          size="hero"
          disabled={starting}
          onClick={handleStart}
          className="self-start gap-2 cursor-pointer"
        >
          {starting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Preparing questions…
            </>
          ) : (
            <>
              <Sparkles size={16} />
              Start AI Practice
            </>
          )}
        </Button>
      </div>
    );
  }

  // ── Finished scorecard view ────────────────────────────────────────────────
  if (isFinished) {
    return (
      <div className="flex flex-col gap-6">
        <div className="rounded-2xl border border-amber-400/25 bg-linear-to-br from-amber-400/10 via-[#0f0f11] to-[#0f0f11] p-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
              <Trophy size={26} className="text-amber-400" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
                Practice Complete
              </p>
              <h2 className="font-serif text-3xl text-stone-100 mt-1">
                Overall Score: {avgScore}/100
              </h2>
              <p className="text-xs text-stone-400 mt-1">
                Completed {results.length} {difficulty} {category} questions in{" "}
                {formatTimer(seconds)}
              </p>
            </div>
          </div>

          <Button
            variant="gold"
            onClick={() => setQuestions([])}
            className="gap-2 cursor-pointer"
          >
            <RotateCcw size={14} />
            New Practice Session
          </Button>
        </div>

        <div className="flex flex-col gap-4">
          {results.map((item, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-white/10 bg-[#0f0f11] p-6 flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-stone-100">
                  Q{idx + 1}. {item.question}
                </p>
                <Badge variant="gold" className="shrink-0">
                  {item.evaluation?.score ?? 0}/100 · {item.evaluation?.verdict}
                </Badge>
              </div>

              <div className="rounded-xl bg-[#141417] border border-white/6 p-4">
                <p className="text-[10px] uppercase tracking-widest text-stone-500 mb-1">
                  Evaluation
                </p>
                <p className="text-xs text-stone-300 leading-relaxed">
                  {item.evaluation?.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                  <p className="text-[10px] uppercase tracking-widest text-emerald-400 mb-2">
                    Strengths
                  </p>
                  <ul className="space-y-1 text-xs text-stone-300">
                    {item.evaluation?.strengths?.map((s, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2
                          size={12}
                          className="text-emerald-400 mt-0.5 shrink-0"
                        />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
                  <p className="text-[10px] uppercase tracking-widest text-amber-400 mb-2">
                    Model Answer
                  </p>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    {item.evaluation?.modelAnswer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Active question view ───────────────────────────────────────────────────
  const q = questions[currentIdx];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Badge variant="gold">
            Question {currentIdx + 1} of {questions.length}
          </Badge>
          {q?.focusArea && (
            <Badge variant="outline" className="border-white/10 text-stone-400">
              {q.focusArea}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-stone-400 font-mono">
          <Clock size={13} className="text-amber-400" />
          {formatTimer(seconds)}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#0f0f11] p-6 sm:p-8 flex flex-col gap-5">
        <h2 className="font-serif text-xl sm:text-2xl text-stone-100 leading-snug">
          {q?.question}
        </h2>

        {showHint && q?.hint && (
          <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-xs text-amber-200 flex items-start gap-2">
            <Lightbulb size={14} className="text-amber-400 shrink-0 mt-0.5" />
            <span>{q.hint}</span>
          </div>
        )}

        <Textarea
          rows={6}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Explain your approach, trade-offs, and key details…"
          className="bg-[#141417] border-white/10 text-stone-100 text-sm leading-relaxed"
        />

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowHint((h) => !h)}
              className="gap-1.5 cursor-pointer"
            >
              <Lightbulb size={13} className="text-amber-400" />
              {showHint ? "Hide hint" : "Show hint"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleVoiceToggle}
              className="gap-1.5 cursor-pointer"
            >
              {listening ? (
                <>
                  <MicOff size={13} className="text-red-400" />
                  Listening…
                </>
              ) : (
                <>
                  <Mic size={13} className="text-amber-400" />
                  Voice input
                </>
              )}
            </Button>
          </div>

          <Button
            variant="gold"
            disabled={evaluating || answer.trim().length < 15}
            onClick={handleSubmitAnswer}
            className="gap-2 cursor-pointer"
          >
            {evaluating ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Evaluating…
              </>
            ) : currentIdx + 1 === questions.length ? (
              <>
                Finish &amp; Score
                <ArrowRight size={14} />
              </>
            ) : (
              <>
                Submit &amp; Next
                <ArrowRight size={14} />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
