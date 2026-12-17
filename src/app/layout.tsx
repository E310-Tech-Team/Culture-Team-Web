import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import localFont from "next/font/local";
import { withBasePath } from "@/lib/basePath";
import "./globals.css";

// latin-ext and vietnamese carry the dotted letters in Yoruba and Igbo names (ẹ, ọ, ṣ, ị, ụ).
const archivo = Archivo({
  subsets: ["latin", "latin-ext", "vietnamese"],
  axes: ["wdth"],
  variable: "--font-archivo",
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

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${archivo.variable} ${ink.variable}`}>
      <body suppressHydrationWarning className="flex min-h-dvh flex-col bg-paper font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
