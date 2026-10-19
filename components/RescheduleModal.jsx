"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CalendarGrid, { toDateKey } from "@/components/CalendarGrid";
import { getInterviewerProfile, rescheduleBooking } from "@/actions/booking";
import { formatDateFull, formatTime, generateSlotsForWindow } from "@/lib/helpers";
import { CalendarClock, Loader2 } from "lucide-react";
import { toast } from "sonner";

const SLOT_DURATION_MINUTES = 45;

export default function RescheduleModal({ open, onOpenChange, booking }) {
  const router = useRouter();
  const [selectedDateKey, setSelectedDateKey] = useState(toDateKey(new Date()));
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !booking?.interviewerId) return;
    let cancelled = false;
    setLoadingProfile(true);
    setSelectedSlot(null);

    getInterviewerProfile(booking.interviewerId)
      .then((res) => {
        if (!cancelled) {
          setProfile(res);
          const firstKey = res?.availabilities?.[0]?.startTime
            ? toDateKey(res.availabilities[0].startTime)
            : toDateKey(new Date());
          setSelectedDateKey(firstKey);
        }
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load available slots.");
      })
      .finally(() => {
        if (!cancelled) setLoadingProfile(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, booking?.interviewerId]);

  const availabilities = useMemo(
    () => profile?.availabilities ?? [],
    [profile?.availabilities]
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

  const activeWindow = availByDate.get(selectedDateKey) ?? null;
  const slots = useMemo(() => {
    if (!activeWindow) return [];
    return generateSlotsForWindow(
      activeWindow.startTime,
      activeWindow.endTime,
      profile?.bookingsAsInterviewer ?? [],
      SLOT_DURATION_MINUTES
    );
  }, [activeWindow, profile?.bookingsAsInterviewer]);

  const handleConfirm = async () => {
    if (!selectedSlot || submitting) return;
    setSubmitting(true);
    try {
      await rescheduleBooking({
        bookingId: booking.id,
        startTime: selectedSlot.startTime.toISOString(),
        endTime: selectedSlot.endTime.toISOString(),
      });
      toast.success("Session rescheduled!");
      onOpenChange(false);
      router.refresh();
    } catch (err) {
      toast.error(err?.message || "Could not reschedule session.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0b0b0e] border-white/12 text-stone-100 max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl flex items-center gap-2">
            <CalendarClock size={18} className="text-amber-400" />
            Reschedule session
          </DialogTitle>
          <DialogDescription className="text-stone-400 text-xs">
            Pick a new calendar date &amp; time slot with{" "}
            {booking?.interviewer?.name ?? "your interviewer"}. No extra credits
            are charged.
          </DialogDescription>
        </DialogHeader>

        {loadingProfile ? (
          <div className="py-10 flex items-center justify-center">
            <Loader2 size={20} className="text-amber-400 animate-spin" />
          </div>
        ) : availabilities.length === 0 ? (
          <div className="py-8 text-center text-xs text-stone-500">
            No open calendar dates configured by this interviewer right now.
          </div>
        ) : (
          <div className="flex flex-col gap-4 py-2">
            <CalendarGrid
              selectedKeys={[selectedDateKey]}
              highlightedKeys={highlightedKeys}
              onSelectDate={(_d, key) => {
                setSelectedDateKey(key);
                setSelectedSlot(null);
              }}
              disableNonHighlighted={true}
              initialMonthDate={availabilities[0]?.startTime}
            />

            {activeWindow && (
              <p className="text-[11px] text-stone-400">
                Slots for{" "}
                <span className="text-amber-300 font-medium">
                  {formatDateFull(activeWindow.startTime)}
                </span>
              </p>
            )}

            {slots.length === 0 ? (
              <p className="text-xs text-stone-500 text-center py-4">
                No slots open on this day.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2 max-h-44 overflow-y-auto">
                {slots.map((slot) => {
                  const isSelected =
                    selectedSlot?.startTime.getTime() ===
                    slot.startTime.getTime();
                  return (
                    <button
                      key={slot.startTime.toISOString()}
                      type="button"
                      disabled={slot.isBooked}
                      onClick={() => setSelectedSlot(slot)}
                      className={`text-xs py-2.5 px-2 rounded-xl border transition-all ${
                        isSelected
                          ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
                          : slot.isBooked
                          ? "border-white/5 text-stone-700 line-through cursor-not-allowed"
                          : "border-white/8 text-stone-300 hover:border-amber-400/30 cursor-pointer"
                      }`}
                    >
                      {formatTime(slot.startTime)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            variant="gold"
            disabled={!selectedSlot || submitting}
            onClick={handleConfirm}
          >
            {submitting ? "Updating…" : "Confirm new time"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
