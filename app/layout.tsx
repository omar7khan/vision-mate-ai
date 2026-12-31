import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vision Mate AI",
  description:
    "An Urdu and English voice assistant for everyday tasks, for people with visual impairments.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
