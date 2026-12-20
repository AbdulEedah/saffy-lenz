import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_CONFIG.fullTitle,
    short_name: SITE_CONFIG.brandName,
    description: SITE_CONFIG.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#141413",
    theme_color: "#141413",
    icons: [{ src: "/icon", sizes: "32x32", type: "image/png" }, { src: "/apple-icon", sizes: "180x180", type: "image/png" }],
  };
}
