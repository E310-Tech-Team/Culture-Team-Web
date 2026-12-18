import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PosterMaker } from "@/components/PosterMaker";
import { COMMUNITY_AWARD_CATEGORIES } from "@/lib/types";

export const metadata: Metadata = { title: "Make your campaign poster | Reach All Hub" };

const FOODIE = COMMUNITY_AWARD_CATEGORIES[COMMUNITY_AWARD_CATEGORIES.length - 1];

/** A link such as /poster?award=3 starts with that award. */
export default async function PosterPage({ searchParams }: { searchParams: Promise<{ award?: string | string[] }> }) {
  const { award } = await searchParams;
  return (
    <>
      <Navbar />
      <main className="wrap py-10 sm:py-16">
        <h1 className="wide max-w-[14ch] text-display">Beg with style</h1>
        <p className="mt-6 max-w-[52ch] text-lead text-muted">Make your campaign poster, then drop it on your status. It takes one minute.</p>
        <PosterMaker firstAward={COMMUNITY_AWARD_CATEGORIES[Number(award) - 1] ?? FOODIE} />
      </main>
      <Footer />
    </>
  );
}
