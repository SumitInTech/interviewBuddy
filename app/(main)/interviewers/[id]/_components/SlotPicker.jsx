"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { bookSlot } from "@/actions/booking";
import useFetch from "@/hooks/use-fetch";
import UpgradeModal from "@/components/UpgradeModal";
import {
  formatDateFull,
  formatTime,
  formatDateTab,
  generateDates,
  generateSlots,
} from "@/lib/helpers";
import { CalendarCheck, Clock, Sparkles, Check, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const SLOT_DURATION_MINUTES = 45;
const DAYS_AHEAD = 7;

export default function SlotPicker({
  interviewer,
  interviewerCredits,
  userCredits,
}) {
  const router = useRouter();
  const dates = useMemo(() => generateDates(DAYS_AHEAD), []);
  const [selectedDate, setSelectedDate] = useState(dates[0]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const { data, loading, error, fn: bookFn } = useFetch(bookSlot);

  const availability = interviewer.availabilities?.[0];
  const canAfford = userCredits >= interviewerCredits;

  const slots = useMemo(() => {
    if (!availability) return [];
    return generateSlots(
      selectedDate,
      availability.startTime,
      availability.endTime,
      interviewer.bookingsAsInterviewer ?? [],
      SLOT_DURATION_MINUTES
    );
  }, [selectedDate, availability, interviewer.bookingsAsInterviewer]);

  useEffect(() => {
    if (data?.success && data.streamCallId) {
      router.push(`/appointments`);
    }
  }, [data, router]);

  const handleDateChange = (date) => {
    setSelectedDate(date);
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

  if (!availability) {
    return (
      <div className="relative bg-[#0a0a0c] border border-white/[0.06] rounded-2xl p-8 text-center flex flex-col items-center gap-3 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />
        <span className="w-12 h-12 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
          <Clock size={20} className="text-stone-600" />
        </span>
        <p className="text-sm text-stone-400 font-medium">No availability set</p>
        <p className="text-xs text-stone-600">This interviewer hasn&apos;t opened any slots yet.</p>
      </div>
    );
  }

  return (
    <>
      <UpgradeModal
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        reason={`You need ${interviewerCredits} credits to book this session. Your current balance is ${userCredits}.`}
      />

      <div className="flex flex-col gap-4">
        {/* ── Main picker card ── */}
        <div className="relative bg-[#0a0a0c] border border-white/[0.06] rounded-2xl overflow-hidden">
          {/* Top golden accent line */}
          <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-amber-400/40 to-transparent" />

          <div className="p-6 flex flex-col gap-5">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-amber-400/[0.07] border border-amber-400/15 flex items-center justify-center shrink-0">
                  <CalendarCheck size={18} className="text-amber-400/80" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-stone-200">
                    Book a session
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Pick a date and time
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0 bg-amber-400/[0.06] border border-amber-400/15 rounded-xl px-3 py-2">
                <p className="text-[10px] text-stone-500 uppercase tracking-wider">Cost</p>
                <p className="text-lg font-bold text-amber-400 leading-none mt-0.5">
                  {interviewerCredits}
                  <span className="text-[10px] font-normal text-stone-500 ml-0.5">cr</span>
                </p>
              </div>
            </div>

            {/* Date tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollbarWidth: "none" }}>
              {dates.map((date) => {
                const label = formatDateTab(date);
                const active = date.toDateString() === selectedDate.toDateString();
                const isToday = date.toDateString() === new Date().toDateString();
                return (
                  <button
                    key={date.toDateString()}
                    type="button"
                    onClick={() => handleDateChange(date)}
                    className={`shrink-0 flex flex-col items-center px-4 py-2.5 rounded-xl border text-xs transition-all duration-300 min-w-[60px] ${
                      active
                        ? "border-amber-400/35 bg-amber-400/[0.08] text-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.06)]"
                        : "border-white/[0.06] text-stone-500 hover:border-white/[0.12] hover:text-stone-400 hover:bg-white/[0.015]"
                    }`}
                  >
                    <span className="font-medium text-[11px]">
                      {isToday ? "Today" : label.top}
                    </span>
                    <span className={`mt-0.5 text-[10px] ${active ? "text-amber-500/60" : "text-stone-600"}`}>
                      {isToday ? `${new Date().getDate()} ${new Date().toLocaleString("default", { month: "short" })}` : label.bottom}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="h-px bg-white/[0.04]" />

            {/* Time grid */}
            {slots.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-6">
                <Clock size={16} className="text-stone-600" />
                <p className="text-xs text-stone-600">
                  No slots available for this date.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {slots.map((slot) => {
                  const isSelected =
                    selectedSlot?.startTime.getTime() === slot.startTime.getTime();

                  return (
                    <button
                      key={slot.startTime.toISOString()}
                      type="button"
                      disabled={slot.isBooked}
                      onClick={() => handleSlotClick(slot)}
                      className={`relative text-xs font-medium px-2 py-3 rounded-xl border transition-all duration-300 ${
                        isSelected
                          ? "border-amber-400/50 bg-amber-400/[0.12] text-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.1)]"
                          : slot.isBooked
                          ? "border-white/[0.04] bg-white/[0.015] text-stone-700 cursor-not-allowed line-through"
                          : "border-white/[0.06] text-stone-400 hover:border-amber-400/25 hover:text-amber-400 hover:bg-amber-400/[0.04] cursor-pointer"
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 rounded-full flex items-center justify-center">
                          <Check size={8} className="text-black" strokeWidth={3} />
                        </span>
                      )}
                      {formatTime(slot.startTime)}
                      {slot.isBooked && (
                        <span className="absolute inset-x-0 bottom-0.5 text-center text-stone-700 leading-none text-[8px] font-normal">
                          booked
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Balance info */}
            <div className="flex items-center justify-between text-xs px-1">
              <span className="text-stone-600">Your balance</span>
              <span className={`font-medium ${canAfford ? "text-stone-400" : "text-red-400"}`}>
                {userCredits} credits
                {!canAfford && " — insufficient"}
              </span>
            </div>
          </div>

          {/* ── Confirm section — inside the same card, no separate card ── */}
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
                {/* Golden divider */}
                <div className="mx-6 h-px bg-linear-to-r from-transparent via-amber-400/25 to-transparent" />

                <div className="p-6 flex flex-col gap-5">
                  <div className="flex items-center gap-2">
                    <Sparkles size={14} className="text-amber-400/70" />
                    <p className="text-xs font-semibold text-stone-500 tracking-widest uppercase">
                      Your booking
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#111114] border border-white/[0.05] p-5 flex flex-col gap-3">
                    <div className="flex justify-between text-xs">
                      <span className="text-stone-500">Date</span>
                      <span className="text-stone-200 font-medium">
                        {formatDateFull(selectedSlot.startTime)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-stone-500">Time</span>
                      <span className="text-stone-200 font-medium">
                        {formatTime(selectedSlot.startTime)} –{" "}
                        {formatTime(selectedSlot.endTime)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-stone-500">Duration</span>
                      <span className="text-stone-200 font-medium">
                        {SLOT_DURATION_MINUTES} minutes
                      </span>
                    </div>
                    <div className="h-px bg-white/[0.05]" />
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-stone-400">Credits charged</span>
                      <span className="text-lg font-bold bg-linear-to-br from-amber-300 to-amber-500 bg-clip-text text-transparent leading-none">
                        −{interviewerCredits}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-stone-600">Balance after</span>
                      <span className="text-stone-500">
                        {userCredits - interviewerCredits} credits
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.05] bg-[#111114] px-3.5 py-3">
                    <span className="text-sm shrink-0">🎥</span>
                    <p className="text-[11px] text-stone-500 font-light leading-relaxed">
                      A video call room will be created and you&apos;ll be redirected
                      immediately after confirming.
                    </p>
                  </div>

                  {error && (
                    <p className="text-xs text-red-400 bg-red-400/[0.08] border border-red-400/15 rounded-xl px-4 py-2.5">
                      {error?.message || error}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      disabled={loading}
                      onClick={() => setSelectedSlot(null)}
                    >
                      Change slot
                    </Button>
                    <Button
                      variant="gold"
                      size="sm"
                      className="flex-1 gap-1.5"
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
