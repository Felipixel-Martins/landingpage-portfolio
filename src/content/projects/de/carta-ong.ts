import imgCarta from "../../../assets/images/ads/carta-ong.png";
import type { ProjectContent } from "../../types";

export default {
  title: "NGO-Brief — Amigos de Patas",
  theme: "light",
  tags: ["html", "css"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/carta-ong/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/carta-ong",
  description:
    "Studienarbeit zu Web-Layout und Typografie in Form eines offiziellen Schreibens für die fiktive Tierschutzorganisation Amigos de Patas.<br/><br/>Fokus auf semantisches HTML5 und sauberes CSS3-Layout.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgCarta,
        alt: "Offizieller Brief Amigos de Patas",
        caption: "NGO-Brieflayout",
      },
    },
  ],
} as const satisfies ProjectContent;
