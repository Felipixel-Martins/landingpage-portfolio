import imgCombinadores from "../../../assets/images/ads/combinadores-css.png";
import type { ProjectContent } from "../../types";

export default {
  title: "CSS-Kombinatoren",
  theme: "dark",
  tags: ["html", "css"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/combinadores-css/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/combinadores-css",
  description:
    "Praxisübung zu CSS3-Kombinator-Selektoren — Nachfahren, direkte Kinder (>), benachbarte Geschwister (+) und allgemeine Geschwister (~) inklusive :hover-Pseudoklassen.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgCombinadores,
        alt: "Visuelle Demo zu CSS-Kombinatoren",
        caption: "Selektoren & Pseudoklassen",
      },
    },
  ],
} as const satisfies ProjectContent;
