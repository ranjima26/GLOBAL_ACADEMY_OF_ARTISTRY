import type { Metadata } from "next";
import { Geist } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import Preloader from "@/components/preloader/Preloader";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Global Academy of Artistry",
  description: "Explore the course exhibition at Global Academy of Artistry, a studio school for drawing, design, motion and digital art.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body>
        {/* Server-rendered cover so the page never paints before the preloader hydrates. */}
        <div
          id="gaa-preloader-cover"
          aria-hidden="true"
          style={{ position: "fixed", inset: 0, zIndex: 10000, background: "#FAF9F5" }}
        />
        <noscript>
          <style>{"#gaa-preloader-cover{display:none}"}</style>
        </noscript>
        <Preloader />
        <SmoothScroll />
        <Cursor />
        {children}
      </body>
    </html>
  );
}
