"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Award } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/95 border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <Link href="/" className="flex items-center gap-3.5 group">
          <div className="relative w-11 h-11 rounded-full overflow-hidden bg-white shadow-2xs border border-slate-200 group-hover:border-[#091420] flex items-center justify-center p-0.5 group-hover:scale-105 transition-all duration-200">
            <Image
              src="/logo.png"
              alt="Reach All Hub Limited"
              width={44}
              height={44}
              className="object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500">
              Culture Team Portal
            </span>
            <span className="text-lg font-serif font-bold text-[#091420] tracking-tight group-hover:text-slate-700 transition-colors">
              Reach All Hub
            </span>
          </div>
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
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/"
            className={`px-3 py-1.5 rounded-full text-xs font-medium ${
              pathname === "/" ? "bg-slate-100 text-[#091420] font-semibold" : "text-slate-600"
            }`}
          >
            Home
          </Link>
          <Link
            href="/about"
            className={`px-3 py-1.5 rounded-full text-xs font-medium ${
              pathname === "/about" ? "bg-slate-100 text-[#091420] font-semibold" : "text-slate-600"
            }`}
          >
            About
          </Link>
          <Link
            href="/nominate"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D2F844] text-[#091420] text-xs font-bold shadow-xs"
          >
            <Award className="w-3.5 h-3.5" />
            Nominate
          </Link>
        </div>
      </div>
    </header>
  );
}
