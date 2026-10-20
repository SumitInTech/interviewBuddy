"use client";

import RouteErrorBoundary from "@/components/RouteErrorBoundary";

export default function MainError({ error, reset }) {
  return <RouteErrorBoundary error={error} reset={reset} />;
}
