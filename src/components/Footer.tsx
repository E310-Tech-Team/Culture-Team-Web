"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#FAF7F2] border-t border-[#E8DFD8] text-[#5A4E51] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-[#E8DFD8]">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-white border border-[#E8DFD8] flex items-center justify-center p-0.5">
              <Image
                src="/logo.png"
                alt="Reach All Hub Limited"
                width={38}
                height={38}
                className="object-contain"
              />
            </div>
            <div>
              <div className="font-serif font-bold text-[#1E1719] text-base">
                Reach All Hub Limited
              </div>
              <div className="text-xs text-[#851C32] font-medium">
                Culture Team Initiative &middot; 2026
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <Link href="/" className="hover:text-[#6B1426] transition-colors">
              Overview
            </Link>
            <Link href="/nominate" className="hover:text-[#6B1426] transition-colors">
              Nomination Form
            </Link>
            <Link href="/voting" className="hover:text-[#6B1426] transition-colors">
              Voting Portal
            </Link>
            <Link href="/admin" className="inline-flex items-center gap-1 text-[#851C32] hover:underline font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              Culture Team Admin
            </Link>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#8A7D81] gap-4">
          <p>
            &copy; 2026 Reach All Hub Limited. All rights reserved.
          </p>
          <p className="flex items-center gap-1">
            Built with purpose for our culture champions <Heart className="w-3.5 h-3.5 text-[#851C32] fill-current" />
          </p>
        </div>
      </div>
    </footer>
  );
}
