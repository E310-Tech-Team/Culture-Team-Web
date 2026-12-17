"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Award, Menu, X } from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";
import { withBasePath } from "@/lib/basePath";

export function Navbar() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/95 border-b border-slate-200/80 shadow-2xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-16 sm:min-h-20 flex items-center justify-between gap-2">
        {/* Brand Logo & Name */}
        <Link href="/" className="flex items-center gap-2 sm:gap-4 group shrink-0">
          <div className="relative flex items-center justify-center shrink-0">
            <Image
              src={withBasePath("/logo-official.png")}
              alt="Reach All Hub Limited"
              width={160}
              height={50}
              className="h-8 sm:h-12 md:h-14 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
              priority
            />
          </div>
          <div className="h-6 sm:h-9 w-px bg-slate-200 hidden sm:block" />
          <span className="text-xs sm:text-base md:text-xl font-extrabold tracking-tight text-[#091420] group-hover:text-slate-700 transition-colors font-sans whitespace-nowrap">
            <span className="hidden sm:inline">Culture Team Portal</span>
            <span className="sm:hidden font-bold">Culture Portal</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2">
          <Link
            href="/"
            className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
              pathname === "/"
                ? "bg-[#091420] text-white shadow-xs"
                : "text-slate-600 hover:text-[#091420] hover:bg-slate-100"
            }`}
          >
            Home
          </Link>

          <Link
            href="/about"
            className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
              pathname === "/about"
                ? "bg-[#091420] text-white shadow-xs"
                : "text-slate-600 hover:text-[#091420] hover:bg-slate-100"
            }`}
          >
            About
          </Link>

          <Link
            href="/voting"
            className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
              pathname === "/voting"
                ? "bg-[#091420] text-white shadow-xs"
                : "text-slate-600 hover:text-[#091420] hover:bg-slate-100"
            }`}
          >
            Vote
          </Link>

          <Link
            href="/nominate"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold tracking-wide bg-[#D2F844] hover:bg-[#C2E834] text-[#091420] shadow-sm hover:shadow-md transition-all transform hover:-translate-y-0.5 active:translate-y-0 ml-2"
          >
            <Award className="w-3.5 h-3.5 text-[#091420]" />
            <span>End-of-Year Awards</span>
          </Link>
        </nav>

        {/* Mobile Navigation */}
        <details className="group relative md:hidden">
          <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl border border-slate-200 text-[#091420] [&::-webkit-details-marker]:hidden">
            <span className="sr-only">Toggle navigation menu</span>
            <Menu className="h-5 w-5 group-open:hidden" aria-hidden="true" />
            <X className="hidden h-5 w-5 group-open:block" aria-hidden="true" />
          </summary>
          <nav id="mobile-navigation" className="absolute right-0 top-12 z-50 w-[min(85vw,18rem)] rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
            {[
              { href: "/", label: "Home" },
              { href: "/about", label: "About" },
              { href: "/voting", label: "Nominate" },
              { href: "/finalists", label: "Finalist Voting" },
              { href: "/nominate", label: "End-of-Year Awards" },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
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

      {/* Kinetic spring scroll progress indicator */}
      <motion.div
        className="h-[2.5px] w-full bg-gradient-to-r from-[#091420] via-[#1E2D42] to-[#D2F844] origin-left pointer-events-none"
        style={{ scaleX }}
      />
    </header>
  );
}
