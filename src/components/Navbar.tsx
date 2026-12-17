"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { withBasePath } from "@/lib/basePath";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/voting", label: "Vote" },
  { href: "/finalists", label: "Finalist vote" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/95 shadow-sm backdrop-blur-md">
      <div className="wrap flex min-h-16 items-center justify-between gap-4 sm:min-h-20">
        <Link href="/" className="group flex shrink-0 items-center gap-2 py-2 sm:gap-4" aria-label="Reach All Hub awards, home">
          <Image
            src={withBasePath("/logo-official.png")}
            alt="Reach All Hub Limited"
            width={364}
            height={122}
            className="h-9 w-auto transition-transform duration-200 group-hover:scale-[1.03] sm:h-12 md:h-14"
            priority
            unoptimized
          />
          <span className="hidden h-8 w-px bg-line sm:block" />
          <span className="hidden whitespace-nowrap text-sm font-extrabold tracking-tight text-ink transition-colors group-hover:text-navy-700 sm:inline md:text-lg">
            Culture Team Portal
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="rounded-full px-3 py-2 text-xs font-semibold tracking-wide text-muted transition-colors hover:bg-wash hover:text-ink aria-[current=page]:bg-ink aria-[current=page]:text-white sm:px-4"
            >
              {label}
            </Link>
          ))}
          <Link href="/nominate" className="btn btn-small ml-2">End-of-Year Awards</Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link href="/nominate" className="btn btn-small px-3 max-[22rem]:hidden">Awards</Link>
          <details className="group relative">
            <summary className="flex h-10 w-10 list-none items-center justify-center rounded-xl border border-line text-ink [&::-webkit-details-marker]:hidden">
              <span className="sr-only">Toggle navigation menu</span>
              <span className="group-open:hidden" aria-hidden="true">☰</span>
              <span className="hidden group-open:inline" aria-hidden="true">×</span>
            </summary>
            <nav aria-label="Main" className="absolute right-0 top-12 z-50 w-[min(85vw,20rem)] rounded-2xl border border-line bg-paper p-2 shadow-xl">
              {[...LINKS, { href: "/nominate", label: "End-of-Year Awards" }].map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
                  className="block rounded-xl px-4 py-3 text-sm font-semibold text-ink hover:bg-wash aria-[current=page]:bg-ink aria-[current=page]:text-white"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
      <div className="h-[2px] w-full bg-gradient-to-r from-ink via-navy-700 to-brand" aria-hidden="true" />
    </header>
  );
}
