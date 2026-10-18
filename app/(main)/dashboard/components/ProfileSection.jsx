"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { GrayTitle } from "@/components/reusables";
import { updateInterviewerProfile } from "@/actions/dashboard";
import { CATEGORIES, YEARS_OPTIONS } from "@/lib/data";
import { toast } from "sonner";
import { Coins, UserCog } from "lucide-react";

export default function ProfileSection({ user }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: user?.title ?? "",
    company: user?.company ?? "",
    yearsExp: user?.yearsExp ?? 3,
    bio: user?.bio ?? "",
    categories: user?.categories ?? [],
    creditRate: user?.creditRate ?? 1,
  });

  const toggleCategory = (val) => {
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(val)
        ? prev.categories.filter((c) => c !== val)
        : [...prev.categories, val],
    }));
  };

  const canSave =
    form.title.trim() &&
    form.company.trim() &&
    form.yearsExp &&
    form.bio.trim() &&
    form.categories.length > 0 &&
    form.creditRate >= 1 &&
    form.creditRate <= 10;

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    try {
      await updateInterviewerProfile(form);
      toast.success("Profile & rate updated!");
      router.refresh();
    } catch (err) {
      toast.error(err?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="bg-[#0f0f11] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center mb-4">
            <UserCog size={18} className="text-amber-400" />
          </span>
          <h2 className="font-serif text-xl tracking-tight">
            <GrayTitle>Profile &amp; session rate</GrayTitle>
          </h2>
          <p className="text-xs text-stone-500 font-light mt-1">
            Control how candidates see you on Explore and how many credits you earn per session.
          </p>
        </div>

        <Badge variant="gold" className="gap-1.5 shrink-0">
          <Coins size={12} />
          {form.creditRate} cr / session
        </Badge>
      </div>

      <div className="h-px bg-white/5" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label className="text-xs text-stone-400">Current title</Label>
          <Input
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            className="bg-[#141417] border-white/10 text-stone-100"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label className="text-xs text-stone-400">Company</Label>
          <Input
            value={form.company}
            onChange={(e) =>
              setForm((p) => ({ ...p, company: e.target.value }))
            }
            className="bg-[#141417] border-white/10 text-stone-100"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label className="text-xs text-stone-400">
          Credits per 45-min session (1–10)
        </Label>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5, 6, 8, 10].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => setForm((p) => ({ ...p, creditRate: rate }))}
              className={`text-xs px-3.5 py-2 rounded-lg border cursor-pointer ${
                Number(form.creditRate) === rate
                  ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                  : "border-white/10 text-stone-400 hover:border-white/20"
              }`}
            >
              {rate} {rate === 1 ? "credit" : "credits"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label className="text-xs text-stone-400">Years of experience</Label>
        <div className="flex flex-wrap gap-2">
          {YEARS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setForm((p) => ({ ...p, yearsExp: opt.value }))}
              className={`text-xs px-3.5 py-2 rounded-lg border cursor-pointer ${
                Number(form.yearsExp) === opt.value
                  ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                  : "border-white/10 text-stone-400 hover:border-white/20"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label className="text-xs text-stone-400">Specialties</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            if (!cat?.value) return null;
            const active = form.categories.includes(cat.value);
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => toggleCategory(cat.value)}
                className={`text-xs px-3.5 py-2 rounded-lg border cursor-pointer ${
                  active
                    ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                    : "border-white/10 text-stone-400 hover:border-white/20"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label className="text-xs text-stone-400">Bio</Label>
        <Textarea
          rows={4}
          maxLength={300}
          value={form.bio}
          onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
          className="bg-[#141417] border-white/10 text-stone-100"
        />
      </div>

      <Button
        variant="gold"
        disabled={!canSave || saving}
        onClick={handleSave}
        className="self-start cursor-pointer"
      >
        {saving ? "Saving…" : "Save profile changes"}
      </Button>
    </section>
  );
}
