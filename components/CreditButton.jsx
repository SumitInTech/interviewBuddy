"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Coins } from "lucide-react";
import UpgradeModal from "./UpgradeModal";
import { Button } from "./ui/button";

export default function CreditButton({
  role,
  credits,
  userPlan = "free",
  transactions = [],
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const handleClick = () => {
    if (role === "INTERVIEWER") {
      router.push("/dashboard");
    } else {
      setOpen(true);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="border-amber-400/25 bg-amber-400/5 hover:bg-amber-400/10 text-amber-300 cursor-pointer gap-1.5"
        onClick={handleClick}
      >
        <Coins size={14} className="text-amber-400" />
        <span className="font-medium tabular-nums">{credits}</span>
        <span className="text-stone-400 hidden sm:inline">
          {role === "INTERVIEWER" ? "Earned" : "Credits"}
        </span>
      </Button>

      <UpgradeModal
        open={open}
        onOpenChange={setOpen}
        userPlan={userPlan}
        credits={credits}
        transactions={transactions}
      />
    </>
  );
}
