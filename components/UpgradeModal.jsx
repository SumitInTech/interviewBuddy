"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import PricingSection from "./PricingSection";
import { AlertCircle, Coins, History, Sparkles } from "lucide-react";
import { formatDate } from "@/lib/helpers";

const TX_LABELS = {
  CREDIT_PURCHASE: {
    label: "Plan Credits",
    cls: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
  },
  BOOKING_DEDUCTION: {
    label: "Session Booked",
    cls: "border-amber-400/25 bg-amber-400/10 text-amber-400",
  },
  BOOKING_EARNING: {
    label: "Session Earned",
    cls: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
  },
  ADMIN_ADJUSTMENT: {
    label: "Credit Refund / Adjustment",
    cls: "border-blue-500/25 bg-blue-500/10 text-blue-400",
  },
};

export default function UpgradeModal({
  open,
  onOpenChange,
  reason,
  userPlan = "free",
  credits = 0,
  transactions = [],
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#09090b] border-amber-200/15 sm:max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-wrap items-start justify-between gap-3 mb-1">
            <div className="flex items-start gap-2.5">
              {reason ? (
                <AlertCircle className="text-amber-400 mt-1 shrink-0" size={20} />
              ) : (
                <Coins className="text-amber-400 mt-1 shrink-0" size={20} />
              )}
              <div>
                <DialogTitle className="font-serif text-2xl text-stone-100">
                  Credits &amp; Plan
                </DialogTitle>
                <DialogDescription className="text-stone-400 mt-1">
                  {reason ||
                    "Manage your monthly credits, upgrade your plan, or review recent activity."}
                </DialogDescription>
              </div>
            </div>

            <div className="flex items-center gap-2 pr-6">
              <Badge variant="gold" className="uppercase text-[10px]">
                {userPlan} plan
              </Badge>
              <Badge
                variant="outline"
                className="border-white/10 text-stone-300 text-xs px-3 py-1"
              >
                {credits} credits available
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="plans" className="mt-2">
          <TabsList className="bg-[#111114] border border-white/10 mb-5">
            <TabsTrigger value="plans" className="gap-1.5 text-xs">
              <Sparkles size={13} className="text-amber-400" />
              Plans &amp; Upgrades
            </TabsTrigger>
            <TabsTrigger value="ledger" className="gap-1.5 text-xs">
              <History size={13} className="text-amber-400" />
              Credit Ledger ({transactions.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="plans" className="pb-4">
            <PricingSection
              userPlan={userPlan}
              onPlanChanged={() => {
                // Keep modal open briefly or let user see updated badge
              }}
            />
          </TabsContent>

          <TabsContent value="ledger" className="pb-4">
            {transactions.length === 0 ? (
              <div className="rounded-2xl border border-white/8 bg-[#0f0f11] py-14 text-center">
                <p className="text-sm text-stone-400">No credit activity yet.</p>
                <p className="text-xs text-stone-600 mt-1">
                  Upgrades, bookings, and refunds will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/8 bg-[#0f0f11] divide-y divide-white/6">
                {transactions.map((tx) => {
                  const meta = TX_LABELS[tx.type] ?? {
                    label: tx.type,
                    cls: "border-white/10 text-stone-400",
                  };
                  const isPositive = tx.amount > 0;
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-4 px-5 py-3.5"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={meta.cls}>
                            {meta.label}
                          </Badge>
                        </div>
                        <span className="text-xs text-stone-500">
                          {formatDate(tx.createdAt)}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-sm font-semibold ${
                          isPositive ? "text-emerald-400" : "text-amber-400"
                        }`}
                      >
                        {isPositive ? `+${tx.amount}` : tx.amount} cr
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
