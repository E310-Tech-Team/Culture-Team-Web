"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { withBasePath } from "@/lib/basePath";

export function Footer() {
  return (
    <footer className="bg-[#091420] border-t border-[#1E2D42] text-slate-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-[#1E2D42]">
          <div className="flex items-center gap-4">
            <div className="px-3.5 py-2 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-xs">
              <Image
                src={withBasePath("/logo-official.png")}
                alt="Reach All Hub Limited"
                width={150}
                height={50}
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </div>
            <div>
              <div className="font-serif font-bold text-white text-base">
                Reach All Hub Limited
              </div>
              <div className="text-xs text-[#D2F844] font-medium ">
                
                Culture Team Initiative &middot; 2026
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/about" className="hover:text-white transition-colors">
              About
            </Link>
            <Link href="/nominate" className="text-[#D2F844] font-semibold hover:underline transition-colors">
              End-of-Year Awards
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
