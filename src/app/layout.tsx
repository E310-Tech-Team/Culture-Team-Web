import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import { withBasePath } from "@/lib/basePath";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

// Kept here as one file: Google serves it in pieces, and then ṣ falls back to another typeface.
const ink = localFont({
  src: "./fonts/oooh-baby.woff",
  variable: "--font-oooh-baby",
  display: "swap",
});

export const metadata: Metadata = {
  title: "End-of-Year Awards | Reach All Hub",
  description: "LEGACY Culture Champion and staff-voted community awards for Reach All Hub Limited.",
  icons: {
    icon: withBasePath("/logo.png"),
  },
};

export const viewport: Viewport = { themeColor: "#091420", colorScheme: "light" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${jakarta.variable} ${cormorant.variable} ${ink.variable}`}>
      <body suppressHydrationWarning className="flex min-h-dvh flex-col bg-paper font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
