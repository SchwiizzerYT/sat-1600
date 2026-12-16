import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SAT 1600 — New Year Winter Edition",
  description:
    "Minimalist premium SAT preparation with tactile Duolingo-style learning paths and real-time practice.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#FAF9F6] text-[#111827] min-h-screen selection:bg-amber-200 selection:text-[#111827]`}
      >
        {children}
      </body>
    </html>
  );
}
