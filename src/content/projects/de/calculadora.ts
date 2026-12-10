import imgCalc from "../../../assets/images/ads/calculadora.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Wissenschaftlicher Rechner",
  theme: "dark",
  tags: ["html", "css", "javascript"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/calculadora/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/calculadora",
  description:
    "Wissenschaftlicher Web-Rechner mit HTML5, CSS3 und reinem JavaScript für das Studium.<br/><br/>Unterstützt Grundrechenarten, Potenzen, Quadratwurzeln, Logarithmen, mathematische Konstanten sowie Trigonometrie (sin, cos, tan).",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgCalc,
        alt: "Oberfläche des wissenschaftlichen Rechners",
        caption: "Rechner-Oberfläche",
      },
    },
  ],
} as const satisfies ProjectContent;
