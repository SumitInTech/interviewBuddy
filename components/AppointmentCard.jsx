"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Calendar,
  CalendarClock,
  Clock,
  Sparkles,
  Star,
  Video,
  XCircle,
} from "lucide-react";
import { FeedbackModal } from "./FeedbackModal";
import RescheduleModal from "./RescheduleModal";
import { cancelBooking, submitSessionReview } from "@/actions/booking";
import { formatDate, formatDuration, formatTime } from "@/lib/helpers";
import { RATING_LABEL, RATING_STYLES, STATUS_STYLES } from "@/lib/data";
import { toast } from "sonner";

export function AppointmentCard({
  booking,
  mode,
  isPast = false,
  userPlan = "free",
}) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(booking.feedback?.sessionRating ?? 5);
  const [comment, setComment] = useState(booking.feedback?.sessionComment ?? "");
  const [savingReview, setSavingReview] = useState(false);

  const { has } = useAuth();
  const router = useRouter();

  const {
    startTime,
    endTime,
    status,
    creditsCharged,
    streamCallId,
    recordingUrl,
    feedback,
  } = booking;

  const person =
    mode === "interviewer" ? booking.interviewee : booking.interviewer;

  const creditsLabel =
    mode === "interviewer"
      ? `+${creditsCharged} credits earned`
      : `−${creditsCharged} credits`;

  const creditsStyle =
    mode === "interviewer"
      ? "border-green-500/20 bg-green-500/10 text-green-400"
      : "border-amber-400/20 bg-amber-400/5 text-amber-400";

  const isUpcoming = status === "SCHEDULED";
  const hasProAccess = has?.({ plan: "pro" }) || userPlan === "pro";
  const hasStarterAccess =
    has?.({ plan: "starter" }) ||
    hasProAccess ||
    userPlan === "starter" ||
    userPlan === "pro";

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await cancelBooking({ bookingId: booking.id });
      toast.success(
        `Session cancelled. ${creditsCharged} credit${
          creditsCharged === 1 ? "" : "s"
        } refunded.`
      );
      setCancelOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err?.message || "Failed to cancel session.");
    } finally {
      setCancelling(false);
    }
  };

  const handleReviewSubmit = async () => {
    setSavingReview(true);
    try {
      await submitSessionReview({
        bookingId: booking.id,
        sessionRating: rating,
        sessionComment: comment,
      });
      toast.success("Thank you for rating your session!");
      setReviewOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err?.message || "Could not submit review.");
    } finally {
      setSavingReview(false);
    }
  };

  return (
    <>
      <FeedbackModal
        open={feedbackOpen}
        onOpenChange={setFeedbackOpen}
        feedback={feedback}
        intervieweeName={
          mode === "interviewer" ? booking.interviewee?.name : undefined
        }
      />

      {mode === "interviewee" && (
        <RescheduleModal
          open={rescheduleOpen}
          onOpenChange={setRescheduleOpen}
          booking={booking}
        />
      )}

      {/* Cancel confirmation dialog */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="bg-[#0b0b0e] border-white/12 text-stone-100 max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Cancel this session?
            </DialogTitle>
            <DialogDescription className="text-stone-400 text-xs">
              This will cancel your booking with {person?.name ?? "the participant"} and refund{" "}
              <span className="text-amber-300 font-medium">
                {creditsCharged} credit{creditsCharged === 1 ? "" : "s"}
              </span>{" "}
              back to the candidate.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setCancelOpen(false)}
              disabled={cancelling}
            >
              Keep booking
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling ? "Cancelling…" : "Confirm cancel"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review dialog */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="bg-[#0b0b0e] border-white/12 text-stone-100 max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Rate your session
            </DialogTitle>
            <DialogDescription className="text-stone-400 text-xs">
              How was your mock interview with {person?.name ?? "your interviewer"}?
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-2">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1.5 rounded-lg hover:bg-amber-400/10 transition-colors cursor-pointer"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    size={22}
                    className={
                      star <= rating
                        ? "text-amber-400 fill-amber-400"
                        : "text-stone-600"
                    }
                  />
                </button>
              ))}
              <span className="text-xs text-stone-400 ml-2">{rating} / 5</span>
            </div>

            <Textarea
              rows={3}
              maxLength={400}
              placeholder="Share feedback on question quality, helpfulness, and pacing…"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setReviewOpen(false)}
              disabled={savingReview}
            >
              Cancel
            </Button>
            <Button
              variant="gold"
              onClick={handleReviewSubmit}
              disabled={savingReview}
            >
              {savingReview ? "Saving…" : "Submit review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <article className="group relative bg-[#0f0f11] border border-white/10 transition-all duration-300 hover:-translate-y-0.5 rounded-2xl bg-linear-to-t from-transparent via-transparent to-amber-300/10 p-6 sm:p-7 flex flex-col gap-5 self-start">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Avatar className="w-12 h-12 sm:w-14 sm:h-14 border border-white/10 rounded-2xl shrink-0">
              <AvatarImage
                src={person?.imageUrl}
                alt={person?.name}
                className="rounded-2xl"
              />
              <AvatarFallback className="rounded-2xl bg-amber-400/10 border border-amber-400/20 text-amber-400 text-lg font-medium">
                {person?.name?.[0] ?? "?"}
              </AvatarFallback>
            </Avatar>

            <div className="flex flex-col gap-1 min-w-0">
              <p className="text-base font-medium text-stone-200 leading-tight truncate">
                {person?.name ?? "—"}
              </p>
              {person?.title && person?.company ? (
                <p className="text-xs text-stone-500 truncate">
                  {person.title}
                  <span className="text-stone-700 mx-1.5">·</span>
                  {person.company}
                </p>
              ) : (
                <p className="text-xs text-stone-600 truncate">
                  {person?.email}
                </p>
              )}
              {mode === "interviewee" && person?.categories?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {person.categories.slice(0, 3).map((cat) => (
                    <span
                      key={cat}
                      className="text-[10px] px-2 py-0.5 rounded-md border border-amber-400/20 bg-amber-400/5 text-amber-400 leading-tight"
                    >
                      {cat.replace("_", " ")}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <Badge variant="outline" className={STATUS_STYLES[status]}>
              {status.charAt(0) + status.slice(1).toLowerCase()}
            </Badge>
            <Badge variant="outline" className={creditsStyle}>
              {creditsLabel}
            </Badge>
          </div>
        </div>

        <div className="h-px bg-white/5" />

        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-stone-600">
              <Calendar size={12} />
              <span className="text-[10px] font-semibold tracking-widest uppercase">
                Date
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-300">
              {formatDate(startTime)}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-stone-600">
              <Clock size={12} />
              <span className="text-[10px] font-semibold tracking-widest uppercase">
                Time
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-300">
              {formatTime(startTime)}
              <span className="text-stone-600 mx-1">–</span>
              {formatTime(endTime)}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-stone-600">
              <Video size={12} />
              <span className="text-[10px] font-semibold tracking-widest uppercase">
                Duration
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-300">
              {formatDuration(startTime, endTime)}
            </p>
          </div>
        </div>

        {feedback?.summary && (
          <div className="rounded-xl border border-white/8 bg-[#141417] px-4 py-3 flex flex-col gap-1.5">
            <p className="text-[10px] font-semibold text-stone-600 tracking-widest uppercase">
              AI Feedback
            </p>
            <p className="text-xs text-stone-400 font-light leading-relaxed line-clamp-2">
              {feedback.summary}
            </p>
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap pt-1">
          {streamCallId && isUpcoming && (
            <Button
              variant={isPast ? "outline" : "gold"}
              size="sm"
              className="gap-2"
              asChild
            >
              <Link href={`/call/${streamCallId}`}>
                <Video size={13} />
                {isPast ? "Open call room" : "Join call"}
              </Link>
            </Button>
          )}

          {!isPast && isUpcoming && mode === "interviewee" && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 cursor-pointer"
              onClick={() => setRescheduleOpen(true)}
            >
              <CalendarClock size={13} />
              Reschedule
            </Button>
          )}

          {!isPast && isUpcoming && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 border-red-500/20 text-red-400 hover:bg-red-500/10 cursor-pointer"
              onClick={() => setCancelOpen(true)}
            >
              <XCircle size={13} />
              Cancel
            </Button>
          )}

          {recordingUrl && hasProAccess && (
            <Button variant="outline" size="sm" className="gap-2" asChild>
              <a
                href={recordingUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                📹 Recording
              </a>
            </Button>
          )}

          {feedback && hasStarterAccess && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 border-amber-400/20 text-amber-400 hover:bg-amber-400/10 hover:border-amber-400/40 cursor-pointer"
                onClick={() => setFeedbackOpen(true)}
              >
                <Sparkles size={12} />
                Full Feedback
              </Button>
              <Badge
                variant="outline"
                className={RATING_STYLES[feedback.overallRating]}
              >
                ✦ {RATING_LABEL[feedback.overallRating]} performance
              </Badge>
            </>
          )}

          {isPast && status !== "CANCELLED" && mode === "interviewee" && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 border-amber-400/20 text-amber-300 hover:bg-amber-400/10 cursor-pointer"
              onClick={() => setReviewOpen(true)}
            >
              <Star
                size={12}
                className={
                  feedback?.sessionRating ? "fill-amber-400 text-amber-400" : ""
                }
              />
              {feedback?.sessionRating
                ? `Rated ${feedback.sessionRating}/5`
                : "Rate session"}
            </Button>
          )}
        </div>
      </article>
    </>
  );
}
