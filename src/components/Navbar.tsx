"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Award, Menu, X } from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";
import { withBasePath } from "@/lib/basePath";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/voting", label: "Vote" },
  { href: "/finalists", label: "Finalist vote" },
];

export function Navbar() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-2xs backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:min-h-20 sm:px-6 lg:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-2 sm:gap-4" aria-label="Reach All Hub awards, home">
          <div className="relative flex shrink-0 items-center justify-center">
            <Image
              src={withBasePath("/logo-official.png")}
              alt="Reach All Hub Limited"
              width={160}
              height={50}
              className="h-8 w-auto object-contain transition-transform duration-200 group-hover:scale-105 sm:h-12 md:h-14"
              priority
              unoptimized
            />
          </div>
          <div className="hidden h-6 w-px bg-slate-200 sm:block sm:h-9" />
          <span className="whitespace-nowrap text-xs font-extrabold tracking-tight text-[#091420] transition-colors group-hover:text-slate-700 sm:text-base md:text-xl">
            <span className="hidden sm:inline">Culture Team Portal</span>
            <span className="font-bold sm:hidden">Culture Portal</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-2 md:flex">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-all ${
                pathname === href ? "bg-[#091420] text-white shadow-xs" : "text-slate-600 hover:bg-slate-100 hover:text-[#091420]"
              }`}
            >
              {label}
            </Link>
          ))}
          <Link href="/nominate" className="ml-2 inline-flex items-center gap-2 rounded-full bg-[#D2F844] px-5 py-2.5 text-xs font-bold tracking-wide text-[#091420] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#C2E834] hover:shadow-md active:translate-y-0">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span>End-of-Year Awards</span>
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link href="/nominate" className="inline-flex items-center rounded-full bg-[#D2F844] px-3 py-2 text-xs font-bold text-[#091420] shadow-sm min-[23rem]:hidden">Awards</Link>
          <details className="group relative">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl border border-slate-200 text-[#091420] [&::-webkit-details-marker]:hidden">
              <span className="sr-only">Toggle navigation menu</span>
              <Menu className="h-5 w-5 group-open:hidden" aria-hidden="true" />
              <X className="hidden h-5 w-5 group-open:block" aria-hidden="true" />
            </summary>
            <nav aria-label="Main" className="absolute right-0 top-12 z-50 w-[min(85vw,18rem)] rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
              {[...LINKS, { href: "/nominate", label: "End-of-Year Awards" }].map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
                  className={`block rounded-xl px-4 py-3 text-sm font-semibold ${
                    pathname === href ? "bg-[#091420] text-white" : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
      <motion.div
        className="pointer-events-none h-[2.5px] w-full origin-left bg-gradient-to-r from-[#091420] via-[#1E2D42] to-[#D2F844]"
        style={{ scaleX }}
        aria-hidden="true"
      />
    </header>
  );
}
