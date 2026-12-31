import type { MetadataRoute } from "next";

/** Tells phones how to install the app and show it full screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Vision Mate AI",
    short_name: "Vision Mate",
    description:
      "An Urdu and English voice assistant for everyday tasks, for people with visual impairments.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f7f6",
    theme_color: "#14212b",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
