"use client";

import { useEffect, useCallback, useState, useRef } from "react";

import {
  StreamTheme,
  SpeakerLayout,
  ParticipantView,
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
  ArrowLeftRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Columns2,
  HelpCircle,
  Loader2,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  PanelRightClose,
  PanelRightOpen,
  UserCheck,
} from "lucide-react";
import AIQuestionsPanel from "./AIQuestions";
import CodePad, { DEFAULT_CODE_TEMPLATE } from "./CodePad";

export default function CallUI({
  callId,
  isInterviewer,
  booking,
  onLeave,
  apiKey,
  token,
  currentUser,
}) {
  const {
    useCallCallingState,
    useLocalParticipant,
    useRemoteParticipants,
    useHasOngoingScreenShare,
    useCallCustomData,
    useMicrophoneState,
  } = useCallStateHooks();

  const call = useCall();
  const callingState = useCallCallingState();
  const localParticipant = useLocalParticipant();
  const remoteParticipants = useRemoteParticipants();
  const hasScreenShare = useHasOngoingScreenShare();
  const customData = useCallCustomData();
  const {
    microphone,
    devices: micDevices,
    selectedDevice: selectedMicId,
    isMute: isMicMuted,
  } = useMicrophoneState();

  const [activeTab, setActiveTab] = useState(
    isInterviewer ? "questions" : "code"
  );
  const [panelOpen, setPanelOpen] = useState(true);
  const [videoLayout, setVideoLayout] = useState("focus"); // "focus" | "split"
  const [swapped, setSwapped] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [scratchNotes, setScratchNotes] = useState("");

  // Lifted Code Pad state so updates stay in sync across all tabs
  const [code, setCode] = useState(DEFAULT_CODE_TEMPLATE);
  const [language, setLanguage] = useState("javascript");
  const [syncedBy, setSyncedBy] = useState(null);
  const [hasUnreadCode, setHasUnreadCode] = useState(false);
  const syncTimerRef = useRef(null);
  const lastRemoteCodeRef = useRef("");

  useEffect(() => {
    const t = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // Hydrate code state from Stream Call custom data (survives tab changes & late joins)
  useEffect(() => {
    if (!customData) return;
    if (
      typeof customData.code === "string" &&
      customData.code !== lastRemoteCodeRef.current &&
      customData.updatedById !== currentUser.id
    ) {
      lastRemoteCodeRef.current = customData.code;
      setCode(customData.code);
      if (customData.language) setLanguage(customData.language);
      if (customData.updatedBy) setSyncedBy(customData.updatedBy);
      if (activeTab !== "code") setHasUnreadCode(true);
    }
  }, [customData, currentUser.id, activeTab]);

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

  // Real-time Code Pad listener on Stream Chat channel (always active regardless of active tab)
  useEffect(() => {
    if (!chatChannel) return;

    const handleCodeEvent = (event) => {
      if (event.type !== "code_pad_update") return;
      if (event.user?.id === currentUser.id) return;
      if (typeof event.code === "string") {
        lastRemoteCodeRef.current = event.code;
        setCode(event.code);
      }
      if (event.language) setLanguage(event.language);
      setSyncedBy(event.user?.name || "Partner");
      if (activeTab !== "code") setHasUnreadCode(true);
    };

    chatChannel.on("code_pad_update", handleCodeEvent);
    return () => {
      chatChannel.off("code_pad_update", handleCodeEvent);
    };
  }, [chatChannel, currentUser.id, activeTab]);

  const broadcastCode = useCallback(
    (nextCode, nextLang) => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(() => {
        if (chatChannel) {
          chatChannel
            .sendEvent({
              type: "code_pad_update",
              code: nextCode,
              language: nextLang,
            })
            .catch(() => {});
        }
        if (call) {
          call
            .update({
              custom: {
                code: nextCode,
                language: nextLang,
                updatedBy: currentUser.name,
                updatedById: currentUser.id,
              },
            })
            .catch(() => {});
        }
      }, 180);
    },
    [chatChannel, call, currentUser.name, currentUser.id]
  );

  const handleCodeChange = (nextCode) => {
    setCode(nextCode);
    broadcastCode(nextCode, language);
  };

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    broadcastCode(code, nextLang);
  };

  const handleResetCode = () => {
    setCode(DEFAULT_CODE_TEMPLATE);
    broadcastCode(DEFAULT_CODE_TEMPLATE, language);
  };

  const handleSendQuestionToChat = async (questionText) => {
    if (!chatChannel) return false;
    try {
      await chatChannel.sendMessage({ text: questionText });
      return true;
    } catch {
      return false;
    }
  };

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
  const remoteParticipant = remoteParticipants[0] ?? null;

  const mainParticipant = swapped
    ? localParticipant
    : remoteParticipant;
  const pipParticipant = swapped
    ? remoteParticipant
    : localParticipant;

  return (
    <div className="h-[calc(100vh-64px)] bg-black flex flex-col overflow-hidden">
      {/* ── Top Session Bar ── */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-2.5 border-b border-white/8 bg-[#0b0b0e] shrink-0 gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 shrink-0">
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
              <p className="text-xs font-medium text-stone-100 truncate">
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

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {/* Mic selector so user can verify/switch active microphone */}
          {micDevices.length > 0 && (
            <div className="hidden xl:flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#121216] px-2.5 py-1">
              {isMicMuted ? (
                <MicOff size={12} className="text-red-400 shrink-0" />
              ) : (
                <Mic size={12} className="text-emerald-400 shrink-0" />
              )}
              <select
                value={selectedMicId || ""}
                onChange={(e) => microphone.select(e.target.value)}
                aria-label="Select microphone"
                className="bg-transparent text-[11px] text-stone-300 outline-none max-w-40 truncate cursor-pointer"
              >
                {micDevices.map((d) => (
                  <option
                    key={d.deviceId}
                    value={d.deviceId}
                    className="bg-[#121216] text-stone-200"
                  >
                    {d.label || "Microphone"}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Session Timer */}
          <div className="hidden md:flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#121216] px-2.5 py-1 text-xs font-mono text-stone-300">
            <Clock size={12} className="text-amber-400" />
            {formatTimer(elapsedSeconds)}
          </div>

          {/* Role Pill */}
          <Badge
            variant="outline"
            className={
              isInterviewer
                ? "border-amber-400/25 bg-amber-400/10 text-amber-300 text-[10px] px-2.5 py-0.5 hidden sm:inline-flex"
                : "border-emerald-500/25 bg-emerald-500/10 text-emerald-300 text-[10px] px-2.5 py-0.5 hidden sm:inline-flex"
            }
          >
            {isInterviewer ? "Interviewer" : "Candidate"}
          </Badge>

          {/* Video Layout Toggle */}
          <Button
            variant="outline"
            size="xs"
            onClick={() =>
              setVideoLayout((l) => (l === "focus" ? "split" : "focus"))
            }
            className="border-white/12 bg-[#121216] text-stone-300 gap-1.5 cursor-pointer"
            title="Switch video layout"
          >
            {videoLayout === "focus" ? (
              <>
                <Columns2 size={12} />
                <span className="hidden sm:inline">Split View</span>
              </>
            ) : (
              <>
                <Maximize2 size={12} />
                <span className="hidden sm:inline">Focus View</span>
              </>
            )}
          </Button>

          {/* Tools Panel Toggle */}
          <Button
            variant="outline"
            size="xs"
            onClick={() => setPanelOpen((o) => !o)}
            className="border-white/12 bg-[#121216] text-stone-300 gap-1.5 cursor-pointer"
          >
            {panelOpen ? (
              <>
                <PanelRightClose size={12} />
                <span className="hidden sm:inline">Hide Panel</span>
              </>
            ) : (
              <>
                <PanelRightOpen size={12} />
                <span>Tools</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* ── Main Workspace ── */}
      <div className="flex flex-col lg:flex-row flex-1 min-h-0 overflow-hidden p-2 sm:p-3 gap-3 bg-black">
        {/* Video Stage */}
        <div className="relative flex-1 min-w-0 min-h-[270px] rounded-2xl border border-white/10 bg-[#09090c] overflow-hidden flex flex-col">
          <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/35 to-transparent z-10 pointer-events-none" />

          <StreamTheme className="ib-stream-theme flex-1 min-h-0 flex flex-col">
            <div className="relative flex-1 min-h-0 p-2 sm:p-3 flex flex-col">
              {hasScreenShare ? (
                <SpeakerLayout participantBarPosition="bottom" />
              ) : videoLayout === "split" ? (
                <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
                  {/* Remote / Partner tile */}
                  <div className="relative min-h-44 rounded-xl overflow-hidden border border-white/10 bg-[#111116] flex items-center justify-center">
                    {remoteParticipant ? (
                      <ParticipantView
                        participant={remoteParticipant}
                        className="w-full h-full"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2.5 text-center p-6">
                        <Avatar className="w-14 h-14 border border-white/15">
                          <AvatarImage src={partner?.imageUrl} />
                          <AvatarFallback className="bg-amber-400/10 text-amber-300 text-lg">
                            {partner?.name?.[0] ?? "?"}
                          </AvatarFallback>
                        </Avatar>
                        <p className="text-xs font-medium text-stone-200">
                          Waiting for {partner?.name}
                        </p>
                        <p className="text-[11px] text-stone-500">
                          They will appear here as soon as they join.
                        </p>
                      </div>
                    )}
                    <span className="absolute top-3 left-3 z-10 rounded-md bg-black/70 border border-white/10 px-2 py-0.5 text-[10px] text-stone-300">
                      {isInterviewer ? "Candidate" : "Interviewer"} ·{" "}
                      {partner?.name}
                    </span>
                  </div>

                  {/* Local self-view tile (always muted locally) */}
                  <div className="relative min-h-44 rounded-xl overflow-hidden border border-white/10 bg-[#111116]">
                    {localParticipant && (
                      <ParticipantView
                        participant={localParticipant}
                        muteAudio={true}
                        className="w-full h-full"
                      />
                    )}
                    <span className="absolute top-3 left-3 z-10 rounded-md bg-black/70 border border-white/10 px-2 py-0.5 text-[10px] text-stone-300">
                      You ({currentUser.name})
                    </span>
                  </div>
                </div>
              ) : (
                /* Spotlight / Focus View: Other person big, Your self-view compact in corner */
                <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden border border-white/10 bg-[#111116] flex items-center justify-center">
                  {mainParticipant ? (
                    <ParticipantView
                      participant={mainParticipant}
                      muteAudio={mainParticipant.isLocalParticipant}
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-center p-6 max-w-sm">
                      <span className="w-14 h-14 rounded-2xl bg-amber-400/10 border border-amber-400/25 flex items-center justify-center">
                        <UserCheck size={24} className="text-amber-400" />
                      </span>
                      <div>
                        <p className="font-serif text-xl text-stone-100">
                          Waiting for {partner?.name} to join
                        </p>
                        <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                          Your camera and microphone are connected. Once{" "}
                          {partner?.name} enters the room, their video will
                          appear here full size.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Label on main spotlight */}
                  <span className="absolute top-3 left-3 z-10 rounded-lg bg-black/75 backdrop-blur border border-white/10 px-2.5 py-1 text-[11px] text-stone-200">
                    {swapped
                      ? `You (${currentUser.name})`
                      : `${isInterviewer ? "Candidate" : "Interviewer"} · ${
                          partner?.name
                        }`}
                  </span>

                  {/* Floating Picture-in-Picture corner view */}
                  {pipParticipant && (
                    <div className="absolute bottom-3 right-3 z-20 w-36 sm:w-48 aspect-video rounded-xl overflow-hidden border border-white/20 bg-[#0d0d12] shadow-2xl group">
                      <ParticipantView
                        participant={pipParticipant}
                        muteAudio={pipParticipant.isLocalParticipant}
                        className="w-full h-full"
                      />
                      <span className="absolute top-1.5 left-1.5 z-10 rounded bg-black/75 px-1.5 py-0.5 text-[10px] text-stone-300">
                        {swapped ? partner?.name : "You"}
                      </span>
                      {remoteParticipant && (
                        <button
                          type="button"
                          onClick={() => setSwapped((s) => !s)}
                          title="Swap main video"
                          className="absolute top-1.5 right-1.5 z-10 rounded bg-black/75 hover:bg-amber-400 hover:text-black text-stone-200 p-1 opacity-80 group-hover:opacity-100 transition-all cursor-pointer"
                        >
                          <ArrowLeftRight size={11} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Call Controls */}
            <div className="shrink-0 border-t border-white/8 bg-[#0c0c10]/95 py-2 px-3">
              <CallControls onLeave={handleLeave} />
            </div>
          </StreamTheme>
        </div>

        {/* Role-Tailored Tools Panel */}
        {panelOpen && (
          <div className="w-full lg:w-[400px] h-[44vh] lg:h-auto shrink-0 flex flex-col rounded-2xl border border-white/10 bg-[#0d0d11] overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-white/8 bg-[#121217] shrink-0">
              {isInterviewer ? (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveTab("questions")}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors cursor-pointer ${
                      activeTab === "questions"
                        ? "text-amber-300 border-b-2 border-amber-400 bg-amber-400/5"
                        : "text-stone-500 hover:text-stone-300"
                    }`}
                  >
                    <HelpCircle size={12} />
                    Question Bank
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("code");
                      setHasUnreadCode(false);
                    }}
                    className={`relative flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors cursor-pointer ${
                      activeTab === "code"
                        ? "text-amber-300 border-b-2 border-amber-400 bg-amber-400/5"
                        : "text-stone-500 hover:text-stone-300"
                    }`}
                  >
                    <Code2 size={12} />
                    Candidate Code
                    {hasUnreadCode && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    )}
                  </button>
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
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("code");
                      setHasUnreadCode(false);
                    }}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors cursor-pointer ${
                      activeTab === "code"
                        ? "text-amber-300 border-b-2 border-amber-400 bg-amber-400/5"
                        : "text-stone-500 hover:text-stone-300"
                    }`}
                  >
                    <Code2 size={12} />
                    Code Pad
                  </button>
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
                </>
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
                    code={code}
                    language={language}
                    syncedBy={syncedBy}
                    onCodeChange={handleCodeChange}
                    onLanguageChange={handleLanguageChange}
                    onReset={handleResetCode}
                    isInterviewer={isInterviewer}
                  />
                </div>
              ) : activeTab === "questions" && isInterviewer ? (
                <div
                  className="flex-1 min-h-0 overflow-y-auto p-4"
                  style={{ scrollbarWidth: "thin" }}
                >
                  <AIQuestionsPanel
                    categories={booking.categories}
                    onSendToChat={handleSendQuestionToChat}
                  />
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
                      Interview Tips
                    </p>
                    {[
                      "Confirm requirements and constraints before writing code",
                      "Explain your thought process and time/space complexity aloud",
                      "Use the Code Pad tab to share your solution live with your interviewer",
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
                      Personal Notes (visible only to you)
                    </p>
                    <Textarea
                      rows={5}
                      value={scratchNotes}
                      onChange={(e) => setScratchNotes(e.target.value)}
                      placeholder="Write key points, edge cases, or questions you want to ask during the interview..."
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
