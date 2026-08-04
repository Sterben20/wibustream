import type { Metadata } from "next";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

import NextTopLoader from 'nextjs-toploader';
import { ThemeProvider } from "@/components/ThemeProvider";
import { Analytics } from "@vercel/analytics/react";

export const metadata: Metadata = {
  title: "WIBU - Anime Streaming",
  description: "Bespoke anime streaming platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${anton.variable} ${inter.variable} ${jetbrainsMono.variable} font-sans bg-[var(--brand-light)] text-[var(--brand-dark)] antialiased min-h-screen relative flex flex-col`}
      >
        <NextTopLoader color="#E53935" showSpinner={false} height={4} shadow="0 0 10px #E53935,0 0 5px #E53935" />
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <div className="dot-pattern absolute inset-0 -z-10 opacity-20 pointer-events-none"></div>
          <Header />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
