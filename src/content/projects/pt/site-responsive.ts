import rioBanner from "../../../assets/images/ads/rio-banner.jpg";
import rioCristo from "../../../assets/images/ads/rio-cristo.jpg";
import rioBondinho from "../../../assets/images/ads/rio-bondinho.jpg";
import rioEscadas from "../../../assets/images/ads/rio-escadas.jpg";
import rioPraia from "../../../assets/images/ads/rio-praia.webp";
import type { ProjectContent } from "../../types";

export default {
  title: "Viagem ao Rio de Janeiro",
  theme: "light",
  tags: ["html", "css", "bootstrap"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/site-responsive/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/site-responsive",
  description:
    "Projeto prático de design responsivo utilizando HTML5, CSS3 e o sistema de grid do Bootstrap.<br/><br/>Apresenta um roteiro turístico pelo Rio de Janeiro destacando o Cristo Redentor, Bondinho do Pão de Açúcar, Escadaria Selarón e praias cariocas com adaptação fluida em qualquer tamanho de tela.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: rioBanner,
        alt: "Panorama do Rio de Janeiro",
        caption: "Capa — Cidade Maravilhosa",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: rioCristo,
        alt: "Cristo Redentor",
        caption: "Cristo Redentor",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: rioBondinho,
        alt: "Bondinho do Pão de Açúcar",
        caption: "Bondinho do Pão de Açúcar",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: rioEscadas,
        alt: "Escadaria Selarón",
        caption: "Escadaria Selarón",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: rioPraia,
        alt: "Praias do Rio de Janeiro",
        caption: "Orla e Praias",
      },
    },
  ],
} as const satisfies ProjectContent;
