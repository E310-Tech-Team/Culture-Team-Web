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
    <html lang="en" className={`${plusJakarta.variable} ${cormorant.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1E1719] antialiased font-sans selection:bg-[#6B1426] selection:text-[#FAF7F2]">
        {children}
      </body>
    </html>
  );
}
