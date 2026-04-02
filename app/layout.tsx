import type { Metadata } from "next";
import { Press_Start_2P, VT323 } from "next/font/google";
import "./globals.css";

const pressStart = Press_Start_2P({
  variable: "--font-press-start",
  subsets: ["latin"],
  weight: "400",
});

const vt323 = VT323({
  variable: "--font-vt323",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "~*~ The Render Pool ~*~ CRT Screenshot Maker ~*~",
  description: "Drop your screenshot into an old-school CRT monitor. Inspired by Tropical Virtual.",
  openGraph: {
    title: "The Render Pool - CRT Screenshot Maker",
    description: "Drop your screenshot into an old-school CRT monitor. Inspired by Tropical Virtual.",
    images: [
      {
        url: "/crt-og.png",
        width: 1200,
        height: 630,
        alt: "The Render Pool CRT Screenshot Maker",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Render Pool - CRT Screenshot Maker",
    description: "Drop your screenshot into an old-school CRT monitor. Inspired by Tropical Virtual.",
    images: ["/crt-og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${pressStart.variable} ${vt323.variable} h-full`}>
      <body className="min-h-full flex flex-col font-[family-name:var(--font-vt323)]">
        {children}
      </body>
    </html>
  );
}
