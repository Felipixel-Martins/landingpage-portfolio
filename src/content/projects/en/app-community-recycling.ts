import imgColeta from "../../../assets/images/ads/coleta-banner.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Community Selective Recycling",
  theme: "dark",
  tags: ["flutter", "dart", "git"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/app-community-recycling/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/app-community-recycling",
  description:
    "Mobile and web application built with Flutter (Dart) for ADS coursework at UNIVALI following Scrum and Test-Driven Development (TDD).<br/><br/>Helps residents track neighborhood recycling collection schedules and request special waste pickups.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgColeta,
        alt: "Community Selective Recycling app screen",
        caption: "Onboarding & neighborhood selection — Coleta Seletiva",
      },
    },
  ],
} as const satisfies ProjectContent;
