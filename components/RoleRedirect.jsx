"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const INTERVIEWER_ONLY = ["/appointments"];
const INTERVIEWEE_ONLY = ["/dashboard"];

export default function RoleRedirect({ role }) {
  const pathname = usePathname();
  const router = useRouter();
  const hasRedirected = useRef(false);

  useEffect(() => {
    if (hasRedirected.current) return;

    if (role === "UNASSIGNED" && pathname !== "/onboarding") {
      hasRedirected.current = true;
      router.replace("/onboarding");
      return;
    }

    if (role === "INTERVIEWER" && pathname.startsWith("/onboarding")) {
      hasRedirected.current = true;
      router.replace("/dashboard");
      return;
    }
    if (role === "INTERVIEWEE" && pathname.startsWith("/onboarding")) {
      hasRedirected.current = true;
      router.replace("/explore");
      return;
    }
    if (
      role === "INTERVIEWER" &&
      INTERVIEWER_ONLY.some((p) => pathname.startsWith(p))
    ) {
      hasRedirected.current = true;
      router.replace("/dashboard");
      return;
    }
    if (
      role === "INTERVIEWEE" &&
      INTERVIEWEE_ONLY.some((p) => pathname.startsWith(p))
    ) {
      hasRedirected.current = true;
      router.replace("/appointments");
      return;
    }
  }, [role, pathname, router]);

  return null;
}
