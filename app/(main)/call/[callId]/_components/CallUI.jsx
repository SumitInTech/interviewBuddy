"use client";

import { useEffect, useCallback, useState } from "react";

import {
  StreamTheme,
  SpeakerLayout,
  useCallStateHooks,
  useCall,
  CallingState,
  CallControls,
} from "@stream-io/video-react-sdk";
import "@stream-io/video-react-sdk/dist/css/styles.css";

import {
  Chat,
  Channel,
  MessageList,
  MessageInput,
  useCreateChatClient,
} from "stream-chat-react";
import "stream-chat-react/dist/css/v2/index.css";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_LABEL } from "@/lib/data";
import { formatDate, formatTime } from "@/lib/helpers";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Loader2,
  MessageSquare,
  PanelRightClose,
  PanelRightOpen,
  Sparkles,
} from "lucide-react";
import AIQuestionsPanel from "./AIQuestions";
import CodePad from "./CodePad";

export default function CallUI({
  callId,
  isInterviewer,
  booking,
  onLeave,
  apiKey,
  token,
  currentUser,
}) {
  const { useCallCallingState } = useCallStateHooks();
  const call = useCall();
  const callingState = useCallCallingState();
  const [activeTab, setActiveTab] = useState("chat");
  const [panelOpen, setPanelOpen] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [scratchNotes, setScratchNotes] = useState("");

  useEffect(() => {
    const t = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const handleLeave = useCallback(async () => {
    try {
      if (call) {
        if (call.state?.recording) {
          await call.stopRecording().catch(() => {});
        }
        await call.leave().catch(() => {});
      }
    } finally {
      onLeave();
    }
  }, [call, onLeave]);

  const chatClient = useCreateChatClient({
    apiKey,
    tokenOrProvider: token,
    userData: {
      id: currentUser.id,
      name: currentUser.name,
      image: currentUser.imageUrl,
    },
  });

  const [chatChannel, setChatChannel] = useState(null);

  useEffect(() => {
    if (!chatClient) return;

    const channel = chatClient.channel("messaging", callId, {
      name: "Interview Chat",
      members: [
        booking.interviewer.clerkUserId,
        booking.interviewee.clerkUserId,
      ],
    });

    channel
      .watch()
      .then(() => setChatChannel(channel))
      .catch(console.error);

    return () => {
      channel.stopWatching().catch(() => {});
    };
  }, [chatClient, callId, booking]);

  if (callingState === CallingState.LEFT) {
    return (
      <div className="h-[calc(100vh-64px)] bg-black flex flex-col items-center justify-center gap-3">
        <Loader2 size={22} className="text-amber-400 animate-spin" />
        <p className="text-stone-400 text-sm">Leaving interview room…</p>
      </div>
    );
  }

  const interviewerName = booking.interviewer.name || "Interviewer";
  const intervieweeName = booking.interviewee.name || "Candidate";
  const partner = isInterviewer ? booking.interviewee : booking.interviewer;

  return (
    <div className="h-[calc(100vh-64px)] bg-black flex flex-col overflow-hidden">
      {/* ── Top Session Bar ── */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/8 bg-[#0b0b0e] shrink-0 gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] text-emerald-300 font-medium">
              Live
            </span>
          </div>

          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar className="w-7 h-7 border border-white/15 shrink-0">
              <AvatarImage src={partner?.imageUrl} alt={partner?.name} />
              <AvatarFallback className="bg-amber-400/15 text-amber-300 text-xs">
                {partner?.name?.[0] ?? "P"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-xs font-medium text-stone-200 truncate">
                {interviewerName}{" "}
                <span className="text-stone-600 mx-1">×</span>{" "}
                {intervieweeName}
              </p>
              <p className="text-[10px] text-stone-500 hidden sm:block">
                {formatDate(booking.startTime)} ·{" "}
                {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#121216] px-2.5 py-1 text-xs font-mono text-stone-300">
            <Clock size={12} className="text-amber-400" />
            {formatTimer(elapsedSeconds)}
          </div>

          <Badge
            variant="outline"
            className={
              isInterviewer
                ? "border-amber-400/25 bg-amber-400/10 text-amber-300 text-[10px] px-2.5 py-0.5"
                : "border-emerald-500/25 bg-emerald-500/10 text-emerald-300 text-[10px] px-2.5 py-0.5"
            }
          >
            {isInterviewer ? "Host · Interviewer" : "Candidate"}
          </Badge>

          <Button
            variant="outline"
            size="xs"
            onClick={() => setPanelOpen((o) => !o)}
            className="border-white/12 bg-[#121216] text-stone-300 gap-1.5 cursor-pointer"
          >
            {panelOpen ? (
              <>
                <PanelRightClose size={12} />
                <span className="hidden sm:inline">Hide Tools</span>
              </>
            ) : (
              <>
                <PanelRightOpen size={12} />
                <span>Show Tools</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* ── Main Workspace ── */}
      <div className="flex flex-col lg:flex-row flex-1 min-h-0 overflow-hidden p-2 sm:p-3 gap-3 bg-black">
        {/* Video Stage */}
        <div className="relative flex-1 min-w-0 min-h-[260px] rounded-2xl border border-white/10 bg-[#09090c] overflow-hidden flex flex-col">
          <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/35 to-transparent z-10 pointer-events-none" />
          <StreamTheme className="ib-stream-theme flex-1 min-h-0 flex flex-col">
            <div className="flex-1 min-h-0">
              <SpeakerLayout participantBarPosition="bottom" />
            </div>
            <div className="shrink-0 border-t border-white/8 bg-[#0c0c10]/90 py-2">
              <CallControls onLeave={handleLeave} />
            </div>
          </StreamTheme>
        </div>

        {/* Side / Bottom Tools Panel */}
        {panelOpen && (
          <div className="w-full lg:w-[390px] h-[44vh] lg:h-auto shrink-0 flex flex-col rounded-2xl border border-white/10 bg-[#0d0d11] overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-white/8 bg-[#121217] shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab("chat")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === "chat"
                    ? "text-amber-300 border-b-2 border-amber-400 bg-amber-400/5"
                    : "text-stone-500 hover:text-stone-300"
                }`}
              >
                <MessageSquare size={12} />
                Chat
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("code")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === "code"
                    ? "text-amber-300 border-b-2 border-amber-400 bg-amber-400/5"
                    : "text-stone-500 hover:text-stone-300"
                }`}
              >
                <Code2 size={12} />
                Code Pad
              </button>
              {isInterviewer ? (
                <button
                  type="button"
                  onClick={() => setActiveTab("ai")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors cursor-pointer ${
                    activeTab === "ai"
                      ? "text-amber-300 border-b-2 border-amber-400 bg-amber-400/5"
                      : "text-stone-500 hover:text-stone-300"
                  }`}
                >
                  <Sparkles size={12} />
                  AI Co-Pilot
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab("brief")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors cursor-pointer ${
                    activeTab === "brief"
                      ? "text-amber-300 border-b-2 border-amber-400 bg-amber-400/5"
                      : "text-stone-500 hover:text-stone-300"
                  }`}
                >
                  <Briefcase size={12} />
                  Session Brief
                </button>
              )}
            </div>

            {/* Panel Body */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {activeTab === "chat" ? (
                chatClient && chatChannel ? (
                  <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                    <Chat client={chatClient} theme="str-chat__theme-dark">
                      <Channel channel={chatChannel}>
                        <div className="str-chat__container flex-1 min-h-0 flex flex-col overflow-hidden">
                          <div
                            className="flex-1 min-h-0 overflow-y-auto"
                            style={{ scrollbarWidth: "thin" }}
                          >
                            <MessageList />
                          </div>
                          <div className="shrink-0 border-t border-white/8">
                            <MessageInput focus />
                          </div>
                        </div>
                      </Channel>
                    </Chat>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <Loader2 size={16} className="text-stone-600 animate-spin" />
                  </div>
                )
              ) : activeTab === "code" ? (
                <div className="flex-1 min-h-0 overflow-y-auto p-4">
                  <CodePad
                    chatChannel={chatChannel}
                    currentUserId={currentUser.id}
                  />
                </div>
              ) : isInterviewer ? (
                <div
                  className="flex-1 min-h-0 overflow-y-auto p-4"
                  style={{ scrollbarWidth: "thin" }}
                >
                  <AIQuestionsPanel categories={booking.categories} />
                </div>
              ) : (
                <div
                  className="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col gap-4"
                  style={{ scrollbarWidth: "thin" }}
                >
                  <div className="rounded-xl border border-white/8 bg-[#141418] p-4 flex flex-col gap-2">
                    <p className="text-[10px] uppercase tracking-widest text-stone-500 font-semibold">
                      Interviewer
                    </p>
                    <p className="text-sm font-medium text-stone-100">
                      {interviewerName}
                    </p>
                    {booking.interviewer.title && booking.interviewer.company && (
                      <p className="text-xs text-stone-400">
                        {booking.interviewer.title} ·{" "}
                        {booking.interviewer.company}
                      </p>
                    )}
                    {booking.categories?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {booking.categories.map((cat) => (
                          <span
                            key={cat}
                            className="text-[10px] px-2 py-0.5 rounded-md border border-amber-400/20 bg-amber-400/8 text-amber-300"
                          >
                            {CATEGORY_LABEL[cat] ?? cat}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-white/8 bg-[#141418] p-4 flex flex-col gap-2">
                    <p className="text-[10px] uppercase tracking-widest text-stone-500 font-semibold">
                      Live Checklist
                    </p>
                    {[
                      "Clarify constraints & edge cases before coding",
                      "Talk through your approach and Big-O complexity",
                      "Use the Code Pad tab to write & trace your solution",
                    ].map((tip) => (
                      <div
                        key={tip}
                        className="flex items-start gap-2 text-xs text-stone-400"
                      >
                        <CheckCircle2
                          size={12}
                          className="text-amber-400 mt-0.5 shrink-0"
                        />
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2 flex-1">
                    <p className="text-[10px] uppercase tracking-widest text-stone-500 font-semibold">
                      Private Scratch Notes (only visible to you)
                    </p>
                    <Textarea
                      rows={5}
                      value={scratchNotes}
                      onChange={(e) => setScratchNotes(e.target.value)}
                      placeholder="Jot down constraints, test cases, or follow-up questions to ask…"
                      className="bg-[#141418] border-white/10 text-stone-200 text-xs flex-1 resize-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
