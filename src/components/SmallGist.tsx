import Link from "next/link";
import { SMALL_GIST } from "@/lib/awardsContent";

/** Why we ask for an email and a code, what is saved, and what is allowed, before someone starts. */
export function SmallGist() {
  return (
    <>
      <dl className="space-y-6">
        {SMALL_GIST.map(([question, answer]) => (
          <div key={question}>
            <dt className="text-lead font-bold">{question}</dt>
            <dd className="mt-1 max-w-[62ch] text-muted">{answer}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-lead">Ready to beg? <Link href="/poster" className="link">Make your campaign poster</Link></p>
    </>
  );
}
