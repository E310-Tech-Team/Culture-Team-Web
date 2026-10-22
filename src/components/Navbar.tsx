"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Award } from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";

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
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2">
        {/* Brand Logo & Name */}
        <Link href="/" className="flex items-center gap-2 sm:gap-4 group shrink-0">
          <div className="relative flex items-center justify-center shrink-0">
            <Image
              src="/logo-official.png"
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

        {/* Desktop Navigation: Home, About Us, Nominate Champion */}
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
            About Us
          </Link>

          <Link
            href="/nominate"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold tracking-wide bg-[#D2F844] hover:bg-[#C2E834] text-[#091420] shadow-sm hover:shadow-md transition-all transform hover:-translate-y-0.5 active:translate-y-0 ml-2"
          >
            <Award className="w-3.5 h-3.5 text-[#091420]" />
            <span>Nominate Champion</span>
          </Link>
        </nav>

        {/* Mobile Navigation */}
        <div className="flex md:hidden items-center gap-1 sm:gap-2">
          <Link
            href="/"
            className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              pathname === "/" ? "bg-slate-100 text-[#091420] font-semibold" : "text-slate-600 hover:text-[#091420]"
            }`}
          >
            Home
          </Link>
          <Link
            href="/about"
            className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              pathname === "/about" ? "bg-slate-100 text-[#091420] font-semibold" : "text-slate-600 hover:text-[#091420]"
            }`}
          >
            About
          </Link>
          <Link
            href="/nominate"
            className="inline-flex items-center gap-1 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#D2F844] text-[#091420] text-xs font-bold shadow-xs active:scale-95 transition-transform"
          >
            <Award className="w-3 h-3" />
            <span>Nominate</span>
          </Link>
        </div>
      </div>

      {/* Kinetic spring scroll progress indicator */}
      <motion.div
        className="h-[2.5px] w-full bg-gradient-to-r from-[#091420] via-[#1E2D42] to-[#D2F844] origin-left pointer-events-none"
        style={{ scaleX }}
      />
    </header>
  );
}
