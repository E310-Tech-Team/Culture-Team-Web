"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#091420] border-t border-[#1E2D42] text-slate-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-[#1E2D42]">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-white border border-slate-700 flex items-center justify-center p-0.5">
              <Image
                src="/logo.png"
                alt="Reach All Hub Limited"
                width={38}
                height={38}
                className="object-contain"
              />
            </div>
            <div>
              <div className="font-serif font-bold text-white text-base">
                Reach All Hub Limited
              </div>
              <div className="text-xs text-[#D2F844] font-medium flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-[#D2F844]" />
                Culture Team Initiative &middot; 2026
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/about" className="hover:text-white transition-colors">
              About Us
            </Link>
            <Link href="/nominate" className="text-[#D2F844] font-semibold hover:underline transition-colors">
              Nominate Champion
            </Link>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>
            &copy; 2026 Reach All Hub Limited. All rights reserved.
          </p>
          <p className="flex items-center gap-1">
            Empowering culture through observable action <Heart className="w-3 h-3 text-[#D2F844] fill-current" />
          </p>
        </div>
      </div>
    </footer>
  );
}
