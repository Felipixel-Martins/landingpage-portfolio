import imgCombinadores from "../../../assets/images/ads/combinadores-css.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Combinadores CSS",
  theme: "dark",
  tags: ["html", "css"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/combinadores-css/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/combinadores-css",
  description:
    "Exercício focado no domínio de seletores combinadores em CSS3: descendentes, filhos diretos (>), irmãos adjacentes (+) e irmãos gerais (~).<br/><br/>Inclui interações com pseudo-classes como :hover para evidenciar na prática a cascata e especificidade das regras de estilo.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgCombinadores,
        alt: "Demonstração visual de Combinadores CSS",
        caption: "Seletores e Pseudo-classes",
      },
    },
  ],
} as const satisfies ProjectContent;
