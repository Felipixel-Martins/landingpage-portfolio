import imgCalc from "../../../assets/images/ads/calculadora.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Scientific Calculator",
  theme: "dark",
  tags: ["html", "css", "javascript"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/calculadora/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/calculadora",
  description:
    "Scientific web calculator built with HTML5, CSS3, and vanilla JavaScript for ADS Web Development coursework.<br/><br/>Supports arithmetic operations, exponents, square roots, logarithms, mathematical constants, and trigonometric functions (sin, cos, tan) with dynamic DOM expression evaluation.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgCalc,
        alt: "Scientific Calculator UI",
        caption: "Scientific Calculator Interface",
      },
    },
  ],
} as const satisfies ProjectContent;
