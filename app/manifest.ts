import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Бюджет",
    short_name: "Бюджет",
    description:
      "Минималистичный трекер бюджета с ручным выбором периода, доходами и расходами.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d1511",
    theme_color: "#0d1511",
    orientation: "portrait",
    icons: [
      {
        src: "/api/icons?size=192",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/api/icons?size=512",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
