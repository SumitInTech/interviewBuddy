"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { bookSlot } from "@/actions/booking";
import useFetch from "@/hooks/use-fetch";
import UpgradeModal from "@/components/UpgradeModal";
import CalendarGrid, { toDateKey } from "@/components/CalendarGrid";
import {
  formatDateFull,
  formatTime,
  generateSlotsForWindow,
} from "@/lib/helpers";
import { CalendarCheck, Clock, Sparkles, Check, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const SLOT_DURATION_MINUTES = 45;

export default function SlotPicker({
  interviewer,
  interviewerCredits,
  userCredits,
  userPlan = "free",
}) {
  const router = useRouter();
  const availabilities = useMemo(
    () => interviewer.availabilities ?? [],
    [interviewer.availabilities]
  );

  const availByDate = useMemo(() => {
    const map = new Map();
    for (const av of availabilities) {
      map.set(toDateKey(av.startTime), av);
    }
    return map;
  }, [availabilities]);

  const highlightedKeys = useMemo(
    () => Array.from(availByDate.keys()),
    [availByDate]
  );

  const [selectedDateKey, setSelectedDateKey] = useState(
    () => highlightedKeys[0] ?? toDateKey(new Date())
  );
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const { data, loading, error, fn: bookFn } = useFetch(bookSlot);
  const canAfford = userCredits >= interviewerCredits;

  const activeWindow = availByDate.get(selectedDateKey) ?? null;

  const slots = useMemo(() => {
    if (!activeWindow) return [];
    return generateSlotsForWindow(
      activeWindow.startTime,
      activeWindow.endTime,
      interviewer.bookingsAsInterviewer ?? [],
      SLOT_DURATION_MINUTES
    );
  }, [activeWindow, interviewer.bookingsAsInterviewer]);

  useEffect(() => {
    if (data?.success && data.streamCallId) {
      router.push(`/appointments`);
      router.refresh();
    }
  }, [data, router]);

  const handleDateSelect = (_dateObj, key) => {
    setSelectedDateKey(key);
    setSelectedSlot(null);
  };

  const handleSlotClick = (slot) => {
    if (!slot.available) return;
    if (!canAfford) {
      setUpgradeOpen(true);
      return;
    }
    setSelectedSlot((prev) =>
      prev?.startTime.getTime() === slot.startTime.getTime() ? null : slot
    );
  };

  const handleConfirm = () => {
    if (!selectedSlot) return;
    bookFn({
      interviewerId: interviewer.id,
      startTime: selectedSlot.startTime.toISOString(),
      endTime: selectedSlot.endTime.toISOString(),
    });
  };

  if (availabilities.length === 0) {
    return (
      <div className="relative bg-[#0a0a0c] border border-white/6 rounded-2xl p-8 text-center flex flex-col items-center gap-3 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />
        <span className="w-12 h-12 rounded-xl bg-white/3 border border-white/6 flex items-center justify-center">
          <Clock size={20} className="text-stone-600" />
        </span>
        <p className="text-sm text-stone-400 font-medium">No open dates yet</p>
        <p className="text-xs text-stone-600">
          This interviewer hasn&apos;t opened any calendar dates for booking yet.
        </p>
      </div>
    );
  }

  return (
    <>
      <UpgradeModal
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        reason={`You need ${interviewerCredits} credits to book this session. Your current balance is ${userCredits}.`}
        userPlan={userPlan}
        credits={userCredits}
      />

      <div className="flex flex-col gap-4">
        <div className="relative bg-[#0a0a0c] border border-white/8 rounded-2xl overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/40 to-transparent" />

          <div className="p-6 flex flex-col gap-5">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-amber-400/7 border border-amber-400/15 flex items-center justify-center shrink-0">
                  <CalendarCheck size={18} className="text-amber-400/80" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-stone-200">
                    Book an appointment
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {availabilities.length} open date
                    {availabilities.length === 1 ? "" : "s"} available
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0 bg-amber-400/6 border border-amber-400/15 rounded-xl px-3 py-2">
                <p className="text-[10px] text-stone-500 uppercase tracking-wider">Cost</p>
                <p className="text-lg font-bold text-amber-400 leading-none mt-0.5">
                  {interviewerCredits}
                  <span className="text-[10px] font-normal text-stone-500 ml-0.5">cr</span>
                </p>
              </div>
            </div>

            {/* Calendar */}
            <div className="flex flex-col gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-500">
                1. Pick a highlighted calendar date
              </p>
              <CalendarGrid
                selectedKeys={[selectedDateKey]}
                highlightedKeys={highlightedKeys}
                onSelectDate={handleDateSelect}
                disableNonHighlighted={true}
                initialMonthDate={availabilities[0]?.startTime}
              />
            </div>

            <div className="h-px bg-white/5" />

            {/* Time grid */}
            <div className="flex flex-col gap-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-500">
                2. Available 45-min slots
                {activeWindow && (
                  <span className="text-amber-400 ml-1.5 normal-case font-normal">
                    ({formatDateFull(activeWindow.startTime)})
                  </span>
                )}
              </p>

              {slots.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-6">
                  <Clock size={16} className="text-stone-600" />
                  <p className="text-xs text-stone-500 text-center">
                    No remaining slots on this date. Pick another highlighted date.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {slots.map((slot) => {
                    const isSelected =
                      selectedSlot?.startTime.getTime() ===
                      slot.startTime.getTime();

                    return (
                      <button
                        key={slot.startTime.toISOString()}
                        type="button"
                        disabled={slot.isBooked}
                        onClick={() => handleSlotClick(slot)}
                        className={`relative text-xs font-medium px-2 py-3 rounded-xl border transition-all duration-200 ${
                          isSelected
                            ? "border-amber-400/50 bg-amber-400/12 text-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.1)]"
                            : slot.isBooked
                            ? "border-white/5 bg-white/2 text-stone-700 cursor-not-allowed line-through"
                            : "border-white/8 text-stone-300 hover:border-amber-400/30 hover:text-amber-300 hover:bg-amber-400/5 cursor-pointer"
                        }`}
                      >
                        {isSelected && (
                          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 rounded-full flex items-center justify-center">
                            <Check size={8} className="text-black" strokeWidth={3} />
                          </span>
                        )}
                        {formatTime(slot.startTime)}
                        {slot.isBooked && (
                          <span className="block text-stone-700 leading-none text-[9px] mt-0.5 font-normal">
                            booked
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Balance info */}
            <div className="flex items-center justify-between text-xs px-1">
              <span className="text-stone-500">Your balance</span>
              <span className={`font-medium ${canAfford ? "text-stone-300" : "text-red-400"}`}>
                {userCredits} credits
                {!canAfford && " — insufficient"}
              </span>
            </div>
          </div>

          {/* Confirm section */}
          <AnimatePresence>
            {selectedSlot && (
              <motion.div
                key="confirm"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="mx-6 h-px bg-linear-to-r from-transparent via-amber-400/25 to-transparent" />

                <div className="p-6 flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <Sparkles size={14} className="text-amber-400/70" />
                    <p className="text-xs font-semibold text-stone-500 tracking-widest uppercase">
                      Confirm booking
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#111114] border border-white/6 p-4 flex flex-col gap-2.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-stone-500">Date</span>
                      <span className="text-stone-200 font-medium">
                        {formatDateFull(selectedSlot.startTime)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500">Time</span>
                      <span className="text-stone-200 font-medium">
                        {formatTime(selectedSlot.startTime)} –{" "}
                        {formatTime(selectedSlot.endTime)}
                      </span>
                    </div>
                    <div className="h-px bg-white/6" />
                    <div className="flex justify-between items-center">
                      <span className="text-stone-400">Credits charged</span>
                      <span className="text-base font-bold text-amber-400">
                        −{interviewerCredits}
                      </span>
                    </div>
                  </div>

                  {error && (
                    <p className="text-xs text-red-400 bg-red-400/8 border border-red-400/15 rounded-xl px-4 py-2.5">
                      {error?.message || error}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 cursor-pointer"
                      disabled={loading}
                      onClick={() => setSelectedSlot(null)}
                    >
                      Change slot
                    </Button>
                    <Button
                      variant="gold"
                      size="sm"
                      className="flex-1 gap-1.5 cursor-pointer"
                      disabled={loading}
                      onClick={handleConfirm}
                    >
                      {loading ? "Creating call…" : "Confirm"}
                      {!loading && <ChevronRight size={14} />}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
