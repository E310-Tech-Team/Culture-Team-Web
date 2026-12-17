import Link from "next/link";
import Image from "next/image";
import { withBasePath } from "@/lib/basePath";

const LINKS = [
  { href: "/nominate", label: "Awards" },
  { href: "/about", label: "How it works" },
  { href: "/voting", label: "Nominate" },
  { href: "/finalists", label: "Finalist vote" },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-navy-800 bg-navy-900 text-slate-400">
      <div className="wrap py-9 sm:py-12">
        <div className="flex flex-col gap-6 border-b border-navy-700 pb-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="shrink-0 rounded-xl bg-white px-3.5 py-2 shadow-sm">
              <Image
                src={withBasePath("/logo-official.png")}
                alt="Reach All Hub Limited"
                width={364}
                height={122}
                className="h-10 w-auto"
                unoptimized
              />
            </div>
            <div>
              <p className="font-serif text-lg font-bold text-white">Reach All Hub Limited</p>
              <p className="text-xs font-medium text-brand">Culture Team Initiative · 2026</p>
            </div>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {LINKS.map(({ href, label }) => (
              <Link key={href} href={href} className="py-2 transition-colors hover:text-white">{label}</Link>
            ))}
          </nav>
        </div>
        <div className="flex flex-col gap-3 pt-5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Reach All Hub Limited. All rights reserved.</p>
          <p className="text-slate-500">Empowering culture through observable action <span className="text-brand" aria-hidden="true">♥</span></p>
        </div>
      </div>
    </footer>
  );
}
