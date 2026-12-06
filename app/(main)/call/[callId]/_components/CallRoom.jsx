"use client";

import { useEffect, useCallback, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  StreamVideoClient,
  StreamVideo,
  StreamCall,
} from "@stream-io/video-react-sdk";
import "@stream-io/video-react-sdk/dist/css/styles.css";
import "stream-chat-react/dist/css/v2/index.css";

import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import CallUI from "./CallUI";

export default function CallRoom({
  callId,
  token,
  apiKey,
  currentUser,
  booking,
  isInterviewer,
}) {
  const router = useRouter();
  const [videoClient, setVideoClient] = useState(null);
  const [call, setCall] = useState(null);
  const [joinError, setJoinError] = useState(null);
  const clientRef = useRef(null);
  const joinedRef = useRef(false);

  useEffect(() => {
    if (joinedRef.current) return;
    joinedRef.current = true;

    const client = new StreamVideoClient({
      apiKey,
      user: {
        id: currentUser.id,
        name: currentUser.name,
        image: currentUser.imageUrl,
      },
      token,
    });

    const callInstance = client.call("default", callId);

    callInstance
      .join({ create: true })
      .then(() => {
        clientRef.current = client;
        setVideoClient(client);
        setCall(callInstance);
      })
      .catch((err) => {
        console.error("Failed to join Stream call:", err);
        setJoinError(
          err?.message || "Unable to connect to the video room right now."
        );
      });

    return () => {
      callInstance.leave().catch(() => {});
      client.disconnectUser().catch(() => {});
      clientRef.current = null;
      joinedRef.current = false;
    };
  }, [
    apiKey,
    callId,
    currentUser.id,
    currentUser.imageUrl,
    currentUser.name,
    token,
  ]);

  const handleLeave = useCallback(() => {
    router.push(isInterviewer ? "/dashboard" : "/appointments");
    router.refresh();
  }, [isInterviewer, router]);

  if (joinError) {
    return (
      <div className="h-[calc(100vh-64px)] bg-black flex flex-col items-center justify-center px-6">
        <div className="max-w-md w-full rounded-2xl border border-white/10 bg-[#0f0f12] p-8 text-center flex flex-col items-center gap-4">
          <span className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
            <AlertTriangle size={22} className="text-amber-400" />
          </span>
          <div>
            <h2 className="font-serif text-2xl text-stone-100">
              Connection issue
            </h2>
            <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">
              {joinError}
            </p>
          </div>
          <div className="flex gap-3 mt-1">
            <Button
              variant="gold"
              size="sm"
              onClick={() => window.location.reload()}
            >
              Retry connection
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href={isInterviewer ? "/dashboard" : "/appointments"}>
                Go back
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!videoClient || !call) {
    return (
      <div className="h-[calc(100vh-64px)] bg-black flex flex-col items-center justify-center gap-4 px-6">
        <div className="w-14 h-14 rounded-2xl border border-amber-400/25 bg-amber-400/8 flex items-center justify-center">
          <Loader2 size={24} className="text-amber-400 animate-spin" />
        </div>
        <div className="text-center">
          <p className="font-serif text-xl text-stone-100">
            Entering Interview Room
          </p>
          <p className="text-xs text-stone-500 mt-1">
            Preparing HD video, live Code Pad, and session chat…
          </p>
        </div>
      </div>
    );
  }

  return (
    <StreamVideo client={videoClient}>
      <StreamCall call={call}>
        <CallUI
          callId={callId}
          isInterviewer={isInterviewer}
          booking={booking}
          onLeave={handleLeave}
          apiKey={apiKey}
          token={token}
          currentUser={currentUser}
        />
      </StreamCall>
    </StreamVideo>
  );
}
