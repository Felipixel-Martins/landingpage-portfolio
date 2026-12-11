import imgCarta from "../../../assets/images/ads/carta-ong.png";
import type { ProjectContent } from "../../types";

export default {
  title: "NGO Letter — Amigos de Patas",
  theme: "light",
  tags: ["html", "css"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/carta-ong/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/carta-ong",
  description:
    "Academic layout and web typography assignment modeling a formal institutional letter for the fictional animal rescue NGO Amigos de Patas.<br/><br/>Applies clean semantic HTML5 document structure, editorial spacing, and responsive CSS3 styling.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgCarta,
        alt: "Amigos de Patas institutional letter",
        caption: "NGO Letter Layout",
      },
    },
  ],
} as const satisfies ProjectContent;
