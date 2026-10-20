"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function RouteErrorBoundary({ error, reset }) {
  useEffect(() => {
    console.error("Route error:", error);
  }, [error]);

  return (
    <main className="min-h-[80vh] bg-black flex items-center justify-center px-6">
      <div className="max-w-md w-full rounded-2xl border border-white/10 bg-[#0f0f11] p-8 text-center flex flex-col items-center gap-4">
        <span className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center">
          <AlertTriangle size={22} className="text-amber-400" />
        </span>
        <div>
          <h2 className="font-serif text-2xl text-stone-100">
            Something went wrong
          </h2>
          <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">
            {error?.message || "An unexpected error occurred while loading this page."}
          </p>
        </div>
        <div className="flex items-center gap-3 mt-2">
          <Button variant="gold" size="sm" onClick={() => reset()} className="gap-1.5">
            <RotateCcw size={13} />
            Try again
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
