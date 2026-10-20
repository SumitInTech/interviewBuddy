"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Code2, Copy, RotateCcw } from "lucide-react";

const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" },
  { value: "sql", label: "SQL" },
];

const STARTER_CODE = `// Collaborative Interview Pad
// Both interviewer and candidate can edit live.

function solve(input) {
  return input;
}
`;

export default function CodePad({ chatChannel, currentUserId }) {
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(STARTER_CODE);
  const [copied, setCopied] = useState(false);
  const [syncedBy, setSyncedBy] = useState(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (!chatChannel) return;

    const handleEvent = (event) => {
      if (event.type !== "code_pad_update") return;
      if (event.user?.id === currentUserId) return;
      if (typeof event.code === "string") setCode(event.code);
      if (event.language) setLanguage(event.language);
      setSyncedBy(event.user?.name || "Partner");
    };

    chatChannel.on("code_pad_update", handleEvent);
    return () => {
      chatChannel.off("code_pad_update", handleEvent);
    };
  }, [chatChannel, currentUserId]);

  const broadcast = (nextCode, nextLang) => {
    if (!chatChannel) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      chatChannel
        .sendEvent({
          type: "code_pad_update",
          code: nextCode,
          language: nextLang,
        })
        .catch(() => {});
    }, 180);
  };

  const handleCodeChange = (e) => {
    const val = e.target.value;
    setCode(val);
    broadcast(val, language);
  };

  const handleLangChange = (e) => {
    const nextLang = e.target.value;
    setLanguage(nextLang);
    broadcast(code, nextLang);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const updated = code.substring(0, start) + "  " + code.substring(end);
      setCode(updated);
      broadcast(updated, language);
      requestAnimationFrame(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      });
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleReset = () => {
    setCode(STARTER_CODE);
    broadcast(STARTER_CODE, language);
  };

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Code2 size={14} className="text-amber-400" />
          <select
            value={language}
            onChange={handleLangChange}
            className="bg-[#141417] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-stone-200 outline-none focus:border-amber-400/40"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          {syncedBy && (
            <Badge
              variant="outline"
              className="border-emerald-500/25 bg-emerald-500/10 text-emerald-400 text-[10px]"
            >
              Live · {syncedBy}
            </Badge>
          )}
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={handleCopy}
            title="Copy code"
            className="text-stone-400 hover:text-stone-100"
          >
            {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={handleReset}
            title="Reset pad"
            className="text-stone-400 hover:text-stone-100"
          >
            <RotateCcw size={12} />
          </Button>
        </div>
      </div>

      <textarea
        value={code}
        onChange={handleCodeChange}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        className="flex-1 min-h-56 w-full resize-none rounded-xl border border-white/10 bg-[#0b0b0e] p-3.5 font-mono text-xs leading-relaxed text-stone-200 outline-none focus:border-amber-400/35"
        placeholder="// Write code together here..."
      />
    </div>
  );
}
