"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { withBasePath } from "@/lib/basePath";

const LINKS = [
  { href: "/nominate", label: "Awards" },
  { href: "/about", label: "How it works" },
  { href: "/poster", label: "Posters" },
  { href: "/finalists", label: "Finalist vote" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-paper">
      <div className="wrap flex min-h-18 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center py-2" aria-label="Reach All Hub awards, home">
          <Image
            src={withBasePath("/logo-official.png")}
            alt="Reach All Hub Limited"
            width={364}
            height={122}
            className="h-11 w-auto sm:h-13"
            priority
            unoptimized
          />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="py-2.5 font-semibold decoration-2 underline-offset-8 decoration-brand hover:underline aria-[current=page]:underline aria-[current=page]:decoration-4"
            >
              {label}
            </Link>
          ))}
          <Link href="/voting" className="btn btn-small">Nominate</Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link href="/voting" className="btn btn-small px-3 max-[22rem]:hidden">Nominate</Link>
          <details className="group">
            <summary className="btn btn-small btn-quiet list-none px-3 [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Menu</span>
              <span className="hidden group-open:inline">Close</span>
            </summary>
            <nav aria-label="Main" className="inked absolute inset-x-0 top-full">
              {[{ href: "/", label: "Home" }, ...LINKS, { href: "/voting", label: "Nominate" }].map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
                  className="wide wrap block border-t border-paper/25 py-5 text-2xl aria-[current=page]:underline"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
