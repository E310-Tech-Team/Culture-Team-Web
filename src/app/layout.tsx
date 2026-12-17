import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
import { withBasePath } from "@/lib/basePath";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "End-of-Year Awards | Reach All Hub",
  description: "LEGACY Culture Champion and staff-voted community awards for Reach All Hub Limited.",
  icons: {
    icon: withBasePath("/logo.png"),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${plusJakarta.variable} ${cormorant.variable}`}>
      <body suppressHydrationWarning className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#091420] antialiased font-sans selection:bg-[#D2F844] selection:text-[#091420]">
        {children}
      </body>
    </html>
  );
}
