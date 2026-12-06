"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Code2, Copy, Eye, Pencil, RotateCcw } from "lucide-react";

const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" },
  { value: "sql", label: "SQL" },
];

export const DEFAULT_CODE_TEMPLATE = `// Shared interview workspace
// Write your solution and talk through edge cases.

function solve(input) {
  return input;
}
`;

export default function CodePad({
  code,
  language,
  syncedBy,
  onCodeChange,
  onLanguageChange,
  onReset,
  isInterviewer = false,
}) {
  const [copied, setCopied] = useState(false);
  const [allowInterviewerEdit, setAllowInterviewerEdit] = useState(false);

  const readOnly = isInterviewer && !allowInterviewerEdit;
  const lineCount = Math.max(code.split("\n").length, 10);

  const handleKeyDown = (e) => {
    if (readOnly) return;
    if (e.key === "Tab") {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const updated = code.substring(0, start) + "  " + code.substring(end);
      onCodeChange(updated);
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

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Code2 size={14} className="text-amber-400 shrink-0" />
          <select
            value={language}
            disabled={readOnly}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="bg-[#141418] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-stone-200 outline-none focus:border-amber-400/40 disabled:opacity-75"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          {syncedBy ? (
            <Badge
              variant="outline"
              className="border-emerald-500/25 bg-emerald-500/10 text-emerald-400 text-[10px]"
            >
              Synced · {syncedBy}
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="border-white/10 text-stone-500 text-[10px]"
            >
              {isInterviewer ? "Live Viewer" : "Auto-syncing"}
            </Badge>
          )}

          {isInterviewer && (
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setAllowInterviewerEdit((v) => !v)}
              className="text-[11px] text-stone-400 hover:text-amber-300 gap-1 px-2 cursor-pointer"
              title={
                allowInterviewerEdit
                  ? "Switch back to view-only"
                  : "Unlock to add hints"
              }
            >
              {allowInterviewerEdit ? (
                <>
                  <Eye size={11} /> View only
                </>
              ) : (
                <>
                  <Pencil size={11} /> Edit
                </>
              )}
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon-xs"
            onClick={handleCopy}
            title="Copy code"
            className="text-stone-400 hover:text-stone-100 cursor-pointer"
          >
            {copied ? (
              <Check size={12} className="text-emerald-400" />
            ) : (
              <Copy size={12} />
            )}
          </Button>

          {!readOnly && (
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={onReset}
              title="Reset editor"
              className="text-stone-400 hover:text-stone-100 cursor-pointer"
            >
              <RotateCcw size={12} />
            </Button>
          )}
        </div>
      </div>

      {/* Line-numbered code area */}
      <div className="flex-1 min-h-56 flex rounded-xl border border-white/10 bg-[#08080b] overflow-hidden focus-within:border-amber-400/35">
        <div
          aria-hidden="true"
          className="py-3.5 px-2.5 bg-[#0d0d12] border-r border-white/6 text-right font-mono text-[11px] leading-[1.65] text-stone-600 select-none overflow-hidden"
        >
          {Array.from({ length: lineCount }).map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <textarea
          value={code}
          readOnly={readOnly}
          onChange={(e) => !readOnly && onCodeChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          className="flex-1 w-full resize-none bg-transparent py-3.5 px-3 font-mono text-xs leading-[1.65] text-stone-200 outline-none"
          placeholder={
            isInterviewer
              ? "Code written by the candidate will appear here automatically..."
              : "Write your solution here..."
          }
        />
      </div>
    </div>
  );
}
