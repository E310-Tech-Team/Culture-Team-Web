"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Award, FileText, BarChart3, Vote, ShieldCheck, Sparkles } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-[#FAF7F2]/90 border-b border-[#E8DFD8] transition-all">
      {/* Subtle top burgundy gradient accent line */}
      <div className="h-0.5 bg-gradient-to-r from-transparent via-[#6B1426]/30 to-transparent w-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <Link href="/" className="flex items-center gap-3.5 group">
          <div className="relative w-12 h-12 rounded-full overflow-hidden bg-white shadow-sm border border-[#E8DFD8] group-hover:border-[#6B1426]/40 flex items-center justify-center p-0.5 group-hover:scale-105 transition-all duration-200">
            <Image
              src="/logo.png"
              alt="Reach All Hub Limited"
              width={48}
              height={48}
              className="object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-widest font-semibold text-[#851C32] flex items-center gap-1">
              Culture Team Portal
            </span>
            <span className="text-lg font-serif font-bold text-[#1E1719] tracking-tight group-hover:text-[#6B1426] transition-colors">
              Reach All Hub
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5">
          <Link
            href="/"
            className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
              pathname === "/"
                ? "bg-gradient-to-r from-[#6B1426] to-[#4E0B18] text-white shadow-sm"
                : "text-[#5A4E51] hover:text-[#1E1719] hover:bg-[#FAF0F2] hover:text-[#6B1426]"
            }`}
          >
            Overview
          </Link>

          <Link
            href="/nominate"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
              pathname === "/nominate"
                ? "bg-gradient-to-r from-[#6B1426] to-[#4E0B18] text-white shadow-sm"
                : "bg-[#FAF0F2] text-[#6B1426] border border-[#6B1426]/20 hover:bg-[#6B1426] hover:text-white"
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Nominate Champion
          </Link>

          <Link
            href="/voting"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
              pathname === "/voting"
                ? "bg-gradient-to-r from-[#6B1426] to-[#4E0B18] text-white shadow-sm"
                : "text-[#5A4E51] hover:text-[#1E1719] hover:bg-[#FAF0F2] hover:text-[#6B1426]"
            }`}
          >
            <Vote className="w-3.5 h-3.5" />
            Voting Portal
            <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-[#FAF0F2] text-[#6B1426] border border-[#6B1426]/20">
              Phase 2
            </span>
          </Link>

          <Link
            href="/admin"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all ${
              pathname === "/admin"
                ? "bg-gradient-to-r from-[#6B1426] to-[#4E0B18] text-white shadow-sm"
                : "text-[#5A4E51] hover:text-[#1E1719] hover:bg-[#FAF0F2] hover:text-[#6B1426]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#851C32]" />
            Culture Team
          </Link>
        </nav>

        {/* Mobile Call-to-action */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/nominate"
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#6B1426] to-[#4E0B18] text-white text-xs font-semibold shadow-sm"
          >
            <Award className="w-3.5 h-3.5" />
            Nominate
          </Link>
          <Link
            href="/admin"
            className="p-2 rounded-full bg-[#FAF0F2] text-[#6B1426] border border-[#6B1426]/20"
            title="Culture Team Portal"
          >
            <BarChart3 className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
