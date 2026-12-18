"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { withBasePath } from "@/lib/basePath";
import { requestJson } from "@/lib/requestJson";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/nominations", label: "Nominations" },
  { href: "/admin/ballot", label: "Ballot" },
  { href: "/admin/staff", label: "Staff list" },
] as const;

/** The admin pages' own menu, shown under the site's navbar once an admin is signed in. */
export function AdminMenu() {
  const path = usePathname().replace(/\/$/, "") || "/";
  const [error, setError] = useState("");

  const signOut = async () => {
    setError("");
    try {
      await requestJson("/api/auth/logout", { method: "POST" });
      window.location.assign(withBasePath("/admin"));
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : "Unable to sign out.");
    }
  };

  return (
    <nav aria-label="Admin" className="mb-10 border-b-2 border-ink">
      <div className="flex flex-wrap items-end">
        <ul className="-mx-1 flex max-w-full gap-x-1 overflow-x-auto px-1 sm:gap-x-4">
          {TABS.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={path === href ? "page" : undefined}
                className="block whitespace-nowrap border-b-4 border-transparent px-2 pt-3 pb-2 font-bold hover:text-brand aria-[current=page]:border-brand aria-[current=page]:text-brand"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="order-first w-full text-right sm:order-none sm:ml-auto sm:w-auto">
          <button type="button" onClick={() => void signOut()} className="link px-2 py-2 sm:py-3">Sign out</button>
        </div>
      </div>
      {error && <p role="alert" className="error py-2">{error}</p>}
    </nav>
  );
}
