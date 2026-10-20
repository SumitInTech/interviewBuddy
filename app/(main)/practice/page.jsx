import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import PageHeader from "@/components/reusables";
import PracticeStudio from "./_components/PracticeStudio";

export default async function PracticePage() {
  const user = await currentUser();
  if (!user) redirect("/");

  return (
    <main className="min-h-screen bg-black">
      <PageHeader
        label="AI Practice Studio"
        gray="Practice solo"
        gold="anytime"
        description="Sharpen your answers with Gemini AI before your next live mock interview."
      />

      <div className="max-w-4xl mx-auto px-6 sm:px-8 py-10">
        <PracticeStudio />
      </div>
    </main>
  );
}
