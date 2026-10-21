import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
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
  title: "Culture Champion: Lead by Example | Reach All Hub",
  description: "Official nomination and culture recognition portal for Reach All Hub Limited Culture Team.",
  icons: {
    icon: "/logo.png",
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
