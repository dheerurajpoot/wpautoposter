import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} – Autonomous WordPress SEO & Content Engine`,
    short_name: SITE_NAME,
    description:
      "Turn raw keywords into fact-checked, RankMath 85+ long-form WordPress articles with AI featured images and autonomous drip scheduling.",
    start_url: "/",
    display: "standalone",
    background_color: "#fdf8f0",
    theme_color: "#162033",
    icons: [
      {
        src: "/favicon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
