import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Abuja Hook Spot",
    short_name: "AHS",
    description: "Where Love Meets in Abuja. A premium, verification-first dating platform. 18+.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF8FB",
    theme_color: "#FFF8FB",
    orientation: "portrait",
    categories: ["social", "lifestyle"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
