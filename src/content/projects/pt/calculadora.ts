import imgCalc from "../../../assets/images/ads/calculadora.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Calculadora Científica",
  theme: "dark",
  tags: ["html", "css", "javascript"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/calculadora/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/calculadora",
  description:
    "Calculadora científica desenvolvida em HTML5, CSS3 e JavaScript puro para a disciplina de Desenvolvimento Web em ADS.<br/><br/>Suporta operações aritméticas, potenciação, raiz quadrada, logaritmos, constantes matemáticas e funções trigonométricas (seno, cosseno e tangente) com manipulação dinâmica via DOM.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgCalc,
        alt: "Interface da Calculadora Científica",
        caption: "Interface da Calculadora Científica",
      },
    },
  ],
} as const satisfies ProjectContent;
