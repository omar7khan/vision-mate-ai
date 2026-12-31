import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Noto_Nastaliq_Urdu } from "next/font/google";
import { AppProvider } from "@/components/AppProvider";
import { ServiceWorker } from "@/components/ServiceWorker";
import "./globals.css";

// Atkinson Hyperlegible was designed by the Braille Institute for low-vision readers.
const latin = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
});

// Nastaliq is the writing style Urdu readers are used to.
const urdu = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-nastaliq",
  preload: false,
});

export const metadata: Metadata = {
  title: "Vision Mate AI",
  description:
    "An Urdu and English voice assistant for everyday tasks, for people with visual impairments.",
  appleWebApp: { capable: true, title: "Vision Mate", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#14212b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${latin.variable} ${urdu.variable}`}>
      <body>
        <AppProvider>{children}</AppProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
