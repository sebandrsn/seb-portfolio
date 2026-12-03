import type { MetadataRoute } from "next";
import { DESCRIPTION, NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: NAME,
    short_name: "sebastian",
    description: DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    icons: [{ src: "/icon", sizes: "64x64", type: "image/png" }],
  };
}
