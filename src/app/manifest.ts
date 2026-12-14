import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zellis Coffee · Taman Merdeka",
    short_name: "Zellis Coffee",
    description:
      "Order specialty coffee, matcha, cream crown drinks & loaded sides from Zellis Coffee Taman Merdeka, Melaka.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFDF5",
    theme_color: "#3E2723",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
