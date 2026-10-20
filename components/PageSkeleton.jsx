export function PageSkeleton({ cards = 6, columns = 3 }) {
  const gridCols =
    columns === 2
      ? "grid-cols-1 lg:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <main className="min-h-screen bg-black">
      <div className="border-b border-white/8 px-8 py-10">
        <div className="max-w-6xl mx-auto flex flex-col gap-3">
          <div className="h-3 w-28 rounded-full bg-amber-400/15 animate-pulse" />
          <div className="h-10 w-72 max-w-full rounded-xl bg-white/8 animate-pulse" />
          <div className="h-4 w-96 max-w-full rounded-lg bg-white/5 animate-pulse" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-8 py-10">
        <div className={`grid ${gridCols} gap-4`}>
          {Array.from({ length: cards }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-white/8 bg-[#0f0f11] p-6 flex flex-col gap-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/8 animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 rounded bg-white/8 animate-pulse" />
                  <div className="h-3 w-24 rounded bg-white/5 animate-pulse" />
                </div>
              </div>
              <div className="h-3 w-full rounded bg-white/5 animate-pulse" />
              <div className="h-3 w-4/5 rounded bg-white/5 animate-pulse" />
              <div className="h-px bg-white/5 my-1" />
              <div className="flex justify-between items-center">
                <div className="h-5 w-20 rounded bg-amber-400/10 animate-pulse" />
                <div className="h-8 w-24 rounded-lg bg-white/8 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
