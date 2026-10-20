import { CodeDemo } from "@/components/demo-components-animate-code";
import { StarsBackgroundDemo } from "@/components/demo-components-backgrounds-stars";
import { AVATARS, LOGOS } from "@/lib/data";
import {
  GoldTitle,
  GrayTitle,
  SectionHeading,
  SectionLabel,
} from "@/components/reusables";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import Link from "next/link";
import PricingSection from "@/components/PricingSection";
import FeaturesSection from "@/components/FeaturesSection";
import RolesSection from "@/components/RolesSection";
import { getCurrentUser } from "@/actions/user";

export default async function LandingPage() {
  const user = await getCurrentUser();

  return (
    <div className="bg-black overflow-x-hidden">
      {/* HERO */}
      <section className="relative min-h-screen grid grid-cols-1 lg:grid-cols-5 px-4 sm:px-8 pt-28 sm:pt-32 pb-20 overflow-hidden">
        <StarsBackgroundDemo />

        {/* LEFT */}
        <div className="col-span-full lg:col-span-3 flex flex-col items-center justify-center text-center lg:-rotate-2">
          <Badge variant="gold">Powered by AI — Now in Beta</Badge>

          <h1 className="font-serif relative text-5xl sm:text-6xl lg:text-7xl tracking-tighter max-w-4xl">
            <GrayTitle>Ace your next interview</GrayTitle>
            <br />
            <GoldTitle>with real experts</GoldTitle>
          </h1>

          <p className="relative text-sm sm:text-base md:text-lg text-stone-400 max-w-xl mt-6 leading-relaxed">
            Book 1:1 mock interviews with senior engineers from top companies.
            Get AI-powered feedback, role-specific questions, and the confidence
            to land your dream job.
          </p>

          <div className="relative flex justify-center gap-2 sm:gap-4 mt-10 sm:w-auto">
            <Link href="/onboarding">
              <Button variant="gold" size="hero">
                Get started
              </Button>
            </Link>

            <Link href="/explore">
              <Button variant="outline" size="hero">
                Browse Interviewers →
              </Button>
            </Link>
          </div>

          <div className="relative flex items-center justify-center gap-3 sm:gap-4 mt-8 sm:mt-16">
            <div className="flex">
              {AVATARS.map((av, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 rounded-full border-2 border-[#0a0a0b] overflow-hidden ${
                    i > 0 ? "-ml-2" : ""
                  }`}
                >
                  <Image
                    src={av.src}
                    alt="user avatar"
                    width={32}
                    height={32}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>

            <p className="text-sm text-stone-500 text-center sm:text-left">
              <strong className="text-stone-400 font-medium">
                2,400+ engineers
              </strong>{" "}
              cracked FAANG interviews via InterviewBuddy
            </p>
          </div>
        </div>

        {/* RIGHT */}
        <div className="col-span-full lg:col-span-2 flex items-center justify-center lg:justify-start mt-12 lg:mt-0 lg:rotate-3">
          <CodeDemo duration={30000} writing />
        </div>
      </section>

      {/* LOGOS */}
      <section className="relative z-10 border-y border-white/10 py-12">
        <p className="text-center text-xs font-medium text-stone-600 tracking-widest uppercase mb-8 px-4">
          Prepared for interviews at top engineering teams
        </p>

        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-10 sm:gap-16 px-6">
          {LOGOS.map((l) => (
            <Image
              key={l.alt}
              src={l.src}
              alt={l.alt}
              width={50}
              height={50}
              className="h-5 sm:h-6 w-auto opacity-55 grayscale hover:opacity-90 transition-opacity"
            />
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <FeaturesSection />

      {/* ROLES */}
      <RolesSection />

      {/* PRICING */}
      <section className="relative z-10 pb-24 sm:pb-28 max-w-5xl mx-auto px-6">
        <div className="text-center mb-14">
          <SectionLabel>Pricing</SectionLabel>
          <SectionHeading
            gray="Simple, transparent"
            gold="credit-based plans"
          />
          <p className="text-stone-400 mt-3 text-sm font-light">
            One credit covers one 45-minute mock session. Unused credits carry forward.
          </p>
        </div>

        <PricingSection userPlan={user?.currentPlan ?? null} />
      </section>

      {/* CTA */}
      <section className="relative z-10 pb-24 max-w-5xl mx-auto px-6">
        <div className="relative border border-amber-400/20 rounded-3xl px-6 sm:px-16 py-16 sm:py-20 bg-linear-to-br from-amber-400/5 to-transparent text-center overflow-hidden">
          <StarsBackgroundDemo />

          <h2 className="font-serif relative text-4xl md:text-5xl leading-tight tracking-tight mb-4">
            <GrayTitle>Your next interview</GrayTitle>
            <br />
            <GoldTitle>starts here</GoldTitle>
          </h2>

          <p className="relative text-stone-400 font-light text-sm mb-10 max-w-md mx-auto">
            Pick an expert interviewer, practice solo with AI, or open your own
            mentoring slots today.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3.5">
            <Link href="/onboarding" className="relative">
              <Button variant="gold" size="hero" className="cursor-pointer w-full sm:w-auto">
                Get started
              </Button>
            </Link>

            <Link href="/explore" className="relative">
              <Button variant="outline" size="hero" className="cursor-pointer w-full sm:w-auto">
                Browse Interviewers →
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
