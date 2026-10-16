"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const INTERVIEWER_ONLY = ["/appointments"];
const INTERVIEWEE_ONLY = ["/dashboard"];

export default function RoleRedirect({ role }) {
  const pathname = usePathname();
  const router = useRouter();
  const lastRedirectKey = useRef("");

  useEffect(() => {
    const key = `${role}:${pathname}`;
    if (lastRedirectKey.current === key) return;

    if (role === "UNASSIGNED" && pathname !== "/onboarding") {
      lastRedirectKey.current = key;
      router.replace("/onboarding");
      return;
    }

    if (role === "INTERVIEWER" && pathname.startsWith("/onboarding")) {
      lastRedirectKey.current = key;
      router.replace("/dashboard");
      return;
    }
    if (role === "INTERVIEWEE" && pathname.startsWith("/onboarding")) {
      lastRedirectKey.current = key;
      router.replace("/explore");
      return;
    }
    if (
      role === "INTERVIEWER" &&
      INTERVIEWER_ONLY.some((p) => pathname.startsWith(p))
    ) {
      lastRedirectKey.current = key;
      router.replace("/dashboard");
      return;
    }
    if (
      role === "INTERVIEWEE" &&
      INTERVIEWEE_ONLY.some((p) => pathname.startsWith(p))
    ) {
      lastRedirectKey.current = key;
      router.replace("/appointments");
      return;
    }
  }, [role, pathname, router]);

  return null;
}
