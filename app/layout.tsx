import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Jay Pandya — Day one. One day.",
  description:
    "Jay Pandya, Junior Software Engineer at Ninja Studio. React, TypeScript, Next.js and Node.js. A pawn on its way to the eighth rank.",
  openGraph: {
    title: "Jay Pandya — Day one. One day.",
    description: "Junior Software Engineer. React, TypeScript, Next.js, Node.js.",
    url: "https://jaypandya.vercel.app",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0e0b0a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${serif.variable} ${mono.variable} font-sans bg-ink text-bone`}>
        {children}
      </body>
    </html>
  );
}
