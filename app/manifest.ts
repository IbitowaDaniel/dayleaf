import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dayleaf",
    short_name: "Dayleaf",
    description: "Document every day of your life.",
    start_url: "/",
    display: "standalone",
    background_color: "#b7d3c0",
    theme_color: "#b7d3c0",
    icons: [
      { src: "/pwa/192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa/512.png", sizes: "512x512", type: "image/png" },
      { src: "/pwa/512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}