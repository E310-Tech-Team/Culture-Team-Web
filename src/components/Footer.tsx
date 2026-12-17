import Link from "next/link";
import Image from "next/image";
import { withBasePath } from "@/lib/basePath";

const LINKS = [
  { href: "/nominate", label: "Awards" },
  { href: "/about", label: "How it works" },
  { href: "/voting", label: "Nominate" },
  { href: "/poster", label: "Posters" },
  { href: "/finalists", label: "Finalist vote" },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t-2 border-ink bg-paper">
      <div className="wrap flex flex-col gap-8 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Image
            src={withBasePath("/logo-official.png")}
            alt="Reach All Hub Limited"
            width={364}
            height={122}
            className="h-16 w-auto"
            unoptimized
          />
          <p className="mt-4 text-sm text-muted">© 2026 Reach All Hub Limited.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7">
          {LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className="py-2.5 font-semibold decoration-2 underline-offset-4 hover:underline">{label}</Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
