import imgTigre from "../../../assets/images/ads/tigre.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Tiger (Panthera tigris)",
  theme: "dark",
  tags: ["html", "css"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/tigre-extincao/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/tigre-extincao",
  description:
    "Informationsseite mit semantischem HTML5 und CSS3 zur Sensibilisierung für den Schutz des bedrohten Tigers (Panthera tigris).",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgTigre,
        alt: "Informationsseite Tiger Panthera tigris",
        caption: "Artenschutz-Artikel",
      },
    },
  ],
} as const satisfies ProjectContent;
