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
  Window,
  useCreateChatClient,
} from "stream-chat-react";
import "stream-chat-react/dist/css/v2/index.css";

import { Badge } from "@/components/ui/badge";
import { MessageSquare, Sparkles, Loader2, Users } from "lucide-react";
import AIQuestionsPanel from "./AIQuestions";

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
      <div className="h-screen bg-black flex flex-col items-center justify-center gap-3">
        <p className="text-stone-400 text-sm">Leaving call…</p>
      </div>
    );
  }

  const interviewerName = booking.interviewer.name || "Interviewer";
  const intervieweeName = booking.interviewee.name || "Interviewee";

  return (
    <div className="h-screen bg-black flex flex-col overflow-hidden">
      {/* ── Top bar ── */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-white/8 bg-[#0f0f11] shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-stone-400 font-medium">Live</span>
          </div>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-1.5">
            <Users size={12} className="text-stone-600" />
            <span className="text-xs text-stone-500">
              {interviewerName}
              <span className="text-stone-700 mx-1">×</span>
              {intervieweeName}
            </span>
          </div>
        </div>
        {isInterviewer && (
          <Badge
            variant="outline"
            className="border-amber-400/20 bg-amber-400/5 text-amber-400 text-[10px] px-2 py-0.5"
          >
            Interviewer
          </Badge>
        )}
      </div>

      {/* ── Body ── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Video */}
        <div className="flex-1 min-w-0 overflow-hidden flex flex-col bg-black">
          <StreamTheme className="flex-1 min-h-0">
            <SpeakerLayout participantBarPosition="bottom" />
            <CallControls onLeave={handleLeave} />
          </StreamTheme>
        </div>

        {/* ── Side panel ── */}
        <div className="w-80 shrink-0 flex flex-col border-l border-white/8 bg-[#0f0f11] overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-white/8 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("chat")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
                activeTab === "chat"
                  ? "text-amber-400 border-b-2 border-amber-400"
                  : "text-stone-500 hover:text-stone-300"
              }`}
            >
              <MessageSquare size={12} />
              Chat
            </button>
            {isInterviewer && (
              <button
                type="button"
                onClick={() => setActiveTab("ai")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
                  activeTab === "ai"
                    ? "text-amber-400 border-b-2 border-amber-400"
                    : "text-stone-500 hover:text-stone-300"
                }`}
              >
                <Sparkles size={12} />
                AI Questions
              </button>
            )}
          </div>

          {/* Content — flex-1 with overflow hidden, only children scroll */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {activeTab === "chat" ? (
              chatClient && chatChannel ? (
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                  <Chat client={chatClient} theme="str-chat__theme-dark">
                    <Channel channel={chatChannel}>
                      <div className="str-chat__container flex-1 min-h-0 flex flex-col overflow-hidden">
                        <div className="flex-1 min-h-0 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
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
            ) : (
              <div className="flex-1 min-h-0 overflow-y-auto p-4" style={{ scrollbarWidth: "thin" }}>
                <AIQuestionsPanel categories={booking.categories} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
