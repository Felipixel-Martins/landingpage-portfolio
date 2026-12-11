import imgCarta from "../../../assets/images/ads/carta-ong.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Carta ONG — Amigos de Patas",
  theme: "light",
  tags: ["html", "css"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/carta-ong/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/carta-ong",
  description:
    "Atividade acadêmica de layout e tipografia web simulando uma carta institucional formal para a ONG Amigos de Patas.<br/><br/>Explora hierarquia textual, espaçamento editorial, estruturação semântica em HTML5 e estilização responsiva com CSS3.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgCarta,
        alt: "Carta institucional Amigos de Patas",
        caption: "Composição da Carta ONG",
      },
    },
  ],
} as const satisfies ProjectContent;
