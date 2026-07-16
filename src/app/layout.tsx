import type { Metadata, Viewport } from "next";
import { Outfit, Cormorant_Garamond, Cairo } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Header from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import BottomNavBar from "@/components/layout/BottomNavBar";
import Providers from "@/app/providers";

const outfit = Outfit({
  variable: "--font-sans",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-heading",
  subsets: ["latin"],
});

const cairo = Cairo({
  weight: ["300", "400", "600", "700"],
  variable: "--font-arabic",
  subsets: ["arabic"],
});

export const metadata: Metadata = {
  title: "Oasis Royale",
  description: "Cinematic Desert Noir Dining Experience",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${cormorant.variable} ${cairo.variable} h-full antialiased`}
    >
      <body className="flex flex-col min-h-screen font-sans">
        <Providers>
          <Header />
          <main className="flex-1">
            <SmoothScroll>{children}</SmoothScroll>
          </main>
          <Footer />
          <BottomNavBar />
        </Providers>
      </body>
    </html>
  );
}
