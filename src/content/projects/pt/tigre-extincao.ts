import imgTigre from "../../../assets/images/ads/tigre.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Tigre (Panthera tigris)",
  theme: "dark",
  tags: ["html", "css"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/tigre-extincao/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/tigre-extincao",
  description:
    "Página informativa desenvolvida com HTML5 semântico e CSS3 dedicada à conscientização sobre o risco de extinção do tigre (Panthera tigris).<br/><br/>Apresenta estrutura editorial organizada em seções temáticas, contraste visual cuidadoso e leitura confortável em desktop e mobile.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgTigre,
        alt: "Página Tigre Panthera tigris",
        caption: "Conteúdo Educativo sobre Conservação",
      },
    },
  ],
} as const satisfies ProjectContent;
