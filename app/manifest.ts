import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.nameEn,
    short_name: SITE.nameEn,
    start_url: "/",
    display: "standalone",
    background_color: "#0A2540",
    theme_color: "#0A2540",
    lang: SITE.languageCode,
    dir: "rtl",
    icons: [], // TODO: add icons once logo/favicon assets are provided
  };
}
