"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

export default function AuthRefresh({ hasDbUser }) {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const refreshedRef = useRef(false);

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      refreshedRef.current = false;
      return;
    }

    if (isSignedIn && !hasDbUser && !refreshedRef.current) {
      refreshedRef.current = true;
      router.refresh();
    }
  }, [isLoaded, isSignedIn, hasDbUser, router]);

  return null;
}
