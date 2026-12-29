import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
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
  // Pages set their own title, e.g. "Prices · Elpris Grid Orchestrator".
  title: {
    default: "Elpris Grid Orchestrator",
    template: "%s · Elpris Grid Orchestrator",
  },
  description:
    "Danish electricity prices (DK1/DK2) and the cheapest times to run your devices.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {/* First thing keyboard users reach: jump past the navigation. */}
        <a
          href="#main"
          className="sr-only rounded-card bg-surface px-4 py-3 font-medium focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-page flex-1 px-4 py-8 focus:outline-none"
        >
          {children}
        </main>
      </body>
    </html>
  );
}
