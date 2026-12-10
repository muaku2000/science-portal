import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ThemeEntrance } from "@/components/ThemeEntrance";

export const metadata: Metadata = {
  title: "Vance Research Lab — Scientific Reports & Analytical Services",
  description:
    "Open-access scientific reports, reproducible laboratory data, and direct online ordering for custom spectroscopic analysis and research consultation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&family=IBM+Plex+Sans:wght@300;400;500;600&family=Space+Grotesk:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ThemeEntrance />
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
