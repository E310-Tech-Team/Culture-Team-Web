"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Award, FileText, BarChart3, Vote, ShieldCheck } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-[#FAF7F2]/90 border-b border-[#E8DFD8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <Link href="/" className="flex items-center gap-3.5 group">
          <div className="relative w-12 h-12 rounded-full overflow-hidden bg-white shadow-sm border border-[#E8DFD8] flex items-center justify-center p-0.5 group-hover:scale-105 transition-transform duration-200">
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
            <span className="text-xs uppercase tracking-widest font-semibold text-[#851C32]">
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
            className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
              pathname === "/"
                ? "bg-[#6B1426] text-white shadow-sm"
                : "text-[#5A4E51] hover:text-[#1E1719] hover:bg-[#F3ECE2]"
            }`}
          >
            Overview
          </Link>

          <Link
            href="/nominate"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              pathname === "/nominate"
                ? "bg-[#6B1426] text-white shadow-sm"
                : "bg-[#6B1426]/10 text-[#6B1426] hover:bg-[#6B1426] hover:text-white"
            }`}
          >
            <Award className="w-4 h-4" />
            Nominate Champion
          </Link>

          <Link
            href="/voting"
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
              pathname === "/voting"
                ? "bg-[#6B1426] text-white shadow-sm"
                : "text-[#5A4E51] hover:text-[#1E1719] hover:bg-[#F3ECE2]"
            }`}
          >
            <Vote className="w-4 h-4" />
            Voting Portal
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-[#E8DFD8] text-[#6B1426]">
              Phase 2
            </span>
          </Link>

          <Link
            href="/admin"
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
              pathname === "/admin"
                ? "bg-[#6B1426] text-white shadow-sm"
                : "text-[#5A4E51] hover:text-[#1E1719] hover:bg-[#F3ECE2]"
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-[#851C32]" />
            Culture Team
          </Link>
        </nav>

        {/* Mobile Call-to-action */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/nominate"
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#6B1426] text-white text-xs font-semibold shadow-sm"
          >
            <Award className="w-3.5 h-3.5" />
            Nominate
          </Link>
          <Link
            href="/admin"
            className="p-2 rounded-full bg-[#F3ECE2] text-[#6B1426]"
            title="Culture Team Portal"
          >
            <BarChart3 className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
