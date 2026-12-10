import imgCombinadores from "../../../assets/images/ads/combinadores-css.png";
import type { ProjectContent } from "../../types";

export default {
  title: "CSS Combinators",
  theme: "dark",
  tags: ["html", "css"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/combinadores-css/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/combinadores-css",
  description:
    "Hands-on CSS3 exercise exploring combinator selectors — descendant, direct child (>), adjacent sibling (+), and general sibling (~).<br/><br/>Includes :hover pseudo-class states to visually demonstrate selector specificity and cascade behavior.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgCombinadores,
        alt: "Visual demo of CSS Combinators",
        caption: "Combinators & Pseudo-classes",
      },
    },
  ],
} as const satisfies ProjectContent;
