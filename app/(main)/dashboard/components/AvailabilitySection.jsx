"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { GrayTitle } from "@/components/reusables";
import CalendarGrid, { toDateKey } from "@/components/CalendarGrid";
import { deleteAvailability, setAvailability } from "@/actions/dashboard";
import { formatDate, formatTime } from "@/lib/helpers";
import { CalendarDays, Clock, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function AvailabilitySection({ initial = [] }) {
  const router = useRouter();
  const availabilities = useMemo(
    () => (Array.isArray(initial) ? initial : initial ? [initial] : []),
    [initial]
  );

  const [selectedDates, setSelectedDates] = useState(() => [
    toDateKey(new Date()),
  ]);
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("17:00");
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const highlightedKeys = useMemo(
    () => availabilities.map((a) => toDateKey(a.startTime)),
    [availabilities]
  );

  const timezone =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "Local time";

  const toggleDate = (_dateObj, key) => {
    setSelectedDates((prev) =>
      prev.includes(key)
        ? prev.length > 1
          ? prev.filter((k) => k !== key)
          : prev
        : [...prev, key]
    );
  };

  const selectNext7Days = () => {
    const keys = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      keys.push(toDateKey(d));
    }
    setSelectedDates(keys);
  };

  const durationMinutes = useMemo(() => {
    if (!startTime || !endTime) return 0;
    const [sh, sm] = startTime.split(":").map(Number);
    const [eh, em] = endTime.split(":").map(Number);
    return eh * 60 + em - (sh * 60 + sm);
  }, [startTime, endTime]);

  const slotCountPerDay =
    durationMinutes >= 45 ? Math.floor(durationMinutes / 45) : 0;

  const handleSave = async () => {
    if (selectedDates.length === 0 || durationMinutes < 45 || saving) return;
    setSaving(true);
    try {
      const [sh, sm] = startTime.split(":").map(Number);
      const [eh, em] = endTime.split(":").map(Number);

      const windows = selectedDates.map((key) => {
        const [y, m, d] = key.split("-").map(Number);
        const s = new Date(y, m - 1, d, sh, sm, 0, 0);
        const e = new Date(y, m - 1, d, eh, em, 0, 0);
        return { startTime: s.toISOString(), endTime: e.toISOString() };
      });

      await setAvailability({ windows });
      toast.success(
        `Opened availability for ${windows.length} calendar date${
          windows.length === 1 ? "" : "s"
        }!`
      );
      router.refresh();
    } catch (err) {
      toast.error(err?.message || "Failed to save availability.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setRemovingId(id);
    try {
      await deleteAvailability({ availabilityId: id });
      toast.success("Date removed from your schedule.");
      router.refresh();
    } catch (err) {
      toast.error(err?.message || "Failed to remove slot.");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <section className="bg-[#0f0f11] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col gap-7">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <span className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center mb-4">
            <CalendarDays size={18} className="text-amber-400" />
          </span>
          <h2 className="font-serif text-xl tracking-tight">
            <GrayTitle>Appointment Calendar &amp; Hours</GrayTitle>
          </h2>
          <p className="text-xs text-stone-400 font-light mt-1">
            Click any calendar dates you want to host mock interviews on, set
            your hours ({timezone}), and save.
          </p>
        </div>

        <Badge
          variant="outline"
          className={
            availabilities.length > 0
              ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
              : "border-white/10 text-stone-400"
          }
        >
          {availabilities.length} open date
          {availabilities.length === 1 ? "" : "s"}
        </Badge>
      </div>

      <div className="h-px bg-white/5" />

      {/* Calendar + Time Config */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-stone-300">
              1. Pick calendar dates ({selectedDates.length} selected)
            </Label>
            <button
              type="button"
              onClick={selectNext7Days}
              className="text-[11px] text-amber-400 hover:text-amber-300 cursor-pointer"
            >
              Select next 7 days
            </button>
          </div>
          <CalendarGrid
            selectedKeys={selectedDates}
            highlightedKeys={highlightedKeys}
            onSelectDate={toggleDate}
          />
          <p className="text-[11px] text-stone-500">
            Amber dot = date already open · Gold fill = currently selected to
            add/update
          </p>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-5 rounded-2xl border border-white/8 bg-[#121216] p-5">
          <div className="flex items-center gap-2">
            <Clock size={15} className="text-amber-400" />
            <p className="text-xs font-medium text-stone-200">
              2. Set time window for selected date
              {selectedDates.length === 1 ? "" : "s"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label className="text-stone-400 text-xs">Start time</Label>
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="bg-[#18181d] border-white/10 text-stone-100"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-stone-400 text-xs">End time</Label>
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="bg-[#18181d] border-white/10 text-stone-100"
              />
            </div>
          </div>

          {durationMinutes < 45 ? (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3.5 py-2.5">
              Window must be at least <strong>45 minutes</strong> so candidates
              can book a 45-min mock interview slot.
            </p>
          ) : (
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/6 px-4 py-3 text-xs text-stone-300">
              Generates{" "}
              <strong className="text-amber-300">
                {slotCountPerDay} interview slot
                {slotCountPerDay === 1 ? "" : "s"}
              </strong>{" "}
              (45 min each) on each selected date.
            </div>
          )}

          <Button
            variant="gold"
            disabled={
              selectedDates.length === 0 || durationMinutes < 45 || saving
            }
            onClick={handleSave}
            className="w-full cursor-pointer"
          >
            {saving
              ? "Saving schedule…"
              : `Open ${selectedDates.length} date${
                  selectedDates.length === 1 ? "" : "s"
                } for booking`}
          </Button>
        </div>
      </div>

      {/* Saved Upcoming Dates */}
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-stone-500">
          Your open appointment dates ({availabilities.length})
        </p>

        {availabilities.length === 0 ? (
          <div className="rounded-xl border border-white/8 bg-[#121216] p-6 text-center text-xs text-stone-500">
            No upcoming dates opened yet. Pick dates on the calendar above and
            click Save.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {availabilities.map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#121216] px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-stone-200 truncate">
                    {formatDate(slot.startTime)}
                  </p>
                  <p className="text-[11px] text-amber-400 mt-0.5">
                    {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  disabled={removingId === slot.id}
                  onClick={() => handleDelete(slot.id)}
                  className="text-stone-500 hover:text-red-400 cursor-pointer shrink-0"
                  aria-label="Remove date"
                >
                  <Trash2 size={13} />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
