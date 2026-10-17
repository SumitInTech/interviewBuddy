"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import CreditButton from "./CreditButton";
import { switchUserRole } from "@/actions/user";
import { CATEGORIES, YEARS_OPTIONS } from "@/lib/data";
import { toast } from "sonner";
import {
  ArrowLeftRight,
  Bell,
  Bot,
  CalendarDays,
  CheckCheck,
  LayoutDashboard,
  Menu,
  Sparkles,
  Users,
  Video,
  Wallet,
  X,
} from "lucide-react";

export default function NavbarClient({
  user,
  transactions = [],
  notifications = [],
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [readIds, setReadIds] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = window.localStorage.getItem("ib_read_notifications");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [switching, setSwitching] = useState(false);
  const notifRef = useRef(null);

  const persistReadIds = (updater) => {
    setReadIds((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      try {
        window.localStorage.setItem(
          "ib_read_notifications",
          JSON.stringify(next)
        );
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    setNotifOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!notifOpen) return;

    const handlePointerDown = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setNotifOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [notifOpen]);

  const [form, setForm] = useState({
    title: user?.title || "",
    company: user?.company || "",
    yearsExp: user?.yearsExp || "",
    bio: user?.bio || "",
    categories: user?.categories || [],
  });

  if (!user) return null;

  const isInterviewer = user.role === "INTERVIEWER";
  const isUnassigned = user.role === "UNASSIGNED";
  const targetRole = isInterviewer ? "INTERVIEWEE" : "INTERVIEWER";

  const hasInterviewerProfile = !!(
    user.title &&
    user.company &&
    user.yearsExp &&
    user.bio &&
    user.categories?.length > 0
  );

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const navItems = isInterviewer
    ? [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/practice", label: "AI Practice", icon: Bot },
      ]
    : isUnassigned
    ? [{ href: "/onboarding", label: "Setup", icon: Sparkles }]
    : [
        { href: "/explore", label: "Explore", icon: Users },
        { href: "/practice", label: "AI Practice", icon: Bot },
        { href: "/appointments", label: "Appointments", icon: CalendarDays },
      ];

  const toggleCategory = (val) => {
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(val)
        ? prev.categories.filter((c) => c !== val)
        : [...prev.categories, val],
    }));
  };

  const canSubmitInterviewer =
    hasInterviewerProfile ||
    (form.title.trim() &&
      form.company.trim() &&
      form.yearsExp &&
      form.bio.trim() &&
      form.categories.length > 0);

  const handleRoleSwitch = async () => {
    if (switching) return;
    setSwitching(true);
    try {
      const payload =
        targetRole === "INTERVIEWER" && !hasInterviewerProfile
          ? { targetRole, ...form }
          : { targetRole };

      const res = await switchUserRole(payload);
      if (res?.needsProfile) {
        toast.error("Please fill in your interviewer profile details first.");
        return;
      }

      setRoleModalOpen(false);
      setMobileOpen(false);
      toast.success(
        targetRole === "INTERVIEWER"
          ? "Switched to Interviewer mode"
          : "Switched to Candidate mode"
      );

      startTransition(() => {
        router.push(targetRole === "INTERVIEWER" ? "/dashboard" : "/explore");
        router.refresh();
      });
    } catch (err) {
      toast.error(err?.message || "Could not switch role.");
    } finally {
      setSwitching(false);
    }
  };

  return (
    <>
      {/* Desktop nav links */}
      <div className="hidden md:flex items-center gap-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Button
              key={item.href}
              variant={active ? "secondary" : "ghost"}
              size="sm"
              className={
                active
                  ? "bg-white/10 text-amber-300 border border-amber-400/20"
                  : "text-stone-400 hover:text-stone-100"
              }
              asChild
            >
              <Link href={item.href}>
                <Icon size={15} />
                <span>{item.label}</span>
              </Link>
            </Button>
          );
        })}
      </div>

      {/* Role badge & switcher */}
      {!isUnassigned && (
        <button
          type="button"
          onClick={() => setRoleModalOpen(true)}
          title="Switch role"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#121216] hover:border-amber-400/35 px-3 py-1.5 text-xs transition-all cursor-pointer"
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isInterviewer ? "bg-amber-400" : "bg-emerald-400"
            }`}
          />
          <span className="text-stone-200 font-medium">
            {isInterviewer ? "Interviewer" : "Candidate"}
          </span>
          <ArrowLeftRight size={12} className="text-stone-500 ml-0.5" />
        </button>
      )}

      {/* Notifications bell */}
      <div className="relative" ref={notifRef}>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => setNotifOpen((o) => !o)}
          className="border-white/12 bg-[#111114] text-stone-300 hover:border-amber-400/30 hover:text-amber-300 relative cursor-pointer"
          aria-label="Notifications"
          aria-expanded={notifOpen}
        >
          <Bell size={15} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-amber-400 text-[#0a0a0b] text-[10px] font-bold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </Button>

        {notifOpen && (
          <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/12 bg-[#0f0f12] shadow-2xl p-4 z-50">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-stone-400">
                Notifications
              </p>
              <div className="flex items-center gap-2">
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      persistReadIds(notifications.map((n) => n.id))
                    }
                    className="text-[11px] text-amber-400 hover:text-amber-300 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCheck size={12} />
                    Mark read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="text-stone-500 hover:text-stone-200 p-0.5 cursor-pointer"
                  aria-label="Close notifications"
                >
                  <X size={13} />
                </button>
              </div>
            </div>

            {notifications.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-xs text-stone-500">All caught up!</p>
                <p className="text-[11px] text-stone-600 mt-1">
                  Upcoming sessions and AI reports appear here.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
                {notifications.map((n) => {
                  const isUnread = !readIds.includes(n.id);
                  const Icon =
                    n.kind === "feedback"
                      ? Sparkles
                      : n.kind === "payout"
                      ? Wallet
                      : Video;
                  return (
                    <Link
                      key={n.id}
                      href={n.href}
                      onClick={() => {
                        persistReadIds((prev) =>
                          prev.includes(n.id) ? prev : [...prev, n.id]
                        );
                        setNotifOpen(false);
                      }}
                      className={`flex items-start gap-2.5 rounded-xl border p-2.5 transition-colors ${
                        isUnread
                          ? "border-amber-400/20 bg-amber-400/5 hover:bg-amber-400/10"
                          : "border-white/6 bg-[#141417] hover:border-white/15"
                      }`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-amber-400/10 border border-amber-400/20 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon size={13} className="text-amber-400" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-stone-200 truncate">
                          {n.title}
                        </p>
                        <p className="text-[11px] text-stone-500 truncate mt-0.5">
                          {n.subtitle}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Credits / Earned button */}
      <CreditButton
        role={isInterviewer ? "INTERVIEWER" : "INTERVIEWEE"}
        credits={
          (isInterviewer ? user.creditBalance : user.credits) ?? 0
        }
        userPlan={user.currentPlan || "free"}
        transactions={transactions}
      />

      {/* Mobile menu button */}
      <Button
        variant="outline"
        size="icon-sm"
        className="md:hidden border-white/12 bg-[#111114] text-stone-300"
        onClick={() => setMobileOpen((o) => !o)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X size={16} /> : <Menu size={16} />}
      </Button>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-[69px] z-40 border-b border-white/10 bg-[#0b0b0e]/95 backdrop-blur-xl p-5 flex flex-col gap-3 md:hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm border ${
                  active
                    ? "border-amber-400/30 bg-amber-400/10 text-amber-300"
                    : "border-white/8 bg-[#121216] text-stone-300"
                }`}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}

          {!isUnassigned && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setRoleModalOpen(true);
              }}
              className="flex items-center justify-between rounded-xl px-4 py-3 text-sm border border-white/8 bg-[#121216] text-stone-200"
            >
              <span className="flex items-center gap-2">
                <ArrowLeftRight size={15} className="text-amber-400" />
                Switch to {isInterviewer ? "Candidate" : "Interviewer"}
              </span>
              <Badge variant="gold" className="text-[10px]">
                {isInterviewer ? "Interviewer" : "Candidate"}
              </Badge>
            </button>
          )}
        </div>
      )}

      {/* Role Switch Dialog */}
      <Dialog open={roleModalOpen} onOpenChange={setRoleModalOpen}>
        <DialogContent className="bg-[#0b0b0e] border-white/12 text-stone-100 max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              Switch to {targetRole === "INTERVIEWER" ? "Interviewer" : "Candidate"} mode
            </DialogTitle>
            <DialogDescription className="text-stone-400">
              {targetRole === "INTERVIEWER"
                ? "Host mock interviews, set your availability & rate, and earn credits."
                : "Browse expert interviewers, practice with AI, and book mock sessions."}
            </DialogDescription>
          </DialogHeader>

          {targetRole === "INTERVIEWER" && !hasInterviewerProfile && (
            <div className="flex flex-col gap-4 py-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-stone-400">Current title</Label>
                  <Input
                    placeholder="Senior Software Engineer"
                    value={form.title}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, title: e.target.value }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-stone-400">Company</Label>
                  <Input
                    placeholder="Google, Stripe, Startup…"
                    value={form.company}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, company: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-stone-400">Experience</Label>
                <div className="flex flex-wrap gap-1.5">
                  {YEARS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setForm((p) => ({ ...p, yearsExp: opt.value }))
                      }
                      className={`text-xs px-3 py-1.5 rounded-lg border cursor-pointer ${
                        Number(form.yearsExp) === opt.value
                          ? "border-amber-400/40 bg-amber-400/10 text-amber-400"
                          : "border-white/10 text-stone-400"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-stone-400">Specialties</Label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => {
                    if (!cat?.value) return null;
                    const active = form.categories.includes(cat.value);
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => toggleCategory(cat.value)}
                        className={`text-xs px-3 py-1.5 rounded-lg border cursor-pointer ${
                          active
                            ? "border-amber-400/40 bg-amber-400/10 text-amber-400"
                            : "border-white/10 text-stone-400"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-stone-400">Bio</Label>
                <Textarea
                  rows={3}
                  maxLength={300}
                  placeholder="Share your background and what candidates can expect."
                  value={form.bio}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, bio: e.target.value }))
                  }
                />
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setRoleModalOpen(false)}
              disabled={switching}
            >
              Cancel
            </Button>
            <Button
              variant="gold"
              disabled={
                switching ||
                isPending ||
                (targetRole === "INTERVIEWER" && !canSubmitInterviewer)
              }
              onClick={handleRoleSwitch}
            >
              {switching
                ? "Switching…"
                : `Switch to ${
                    targetRole === "INTERVIEWER" ? "Interviewer" : "Candidate"
                  }`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
