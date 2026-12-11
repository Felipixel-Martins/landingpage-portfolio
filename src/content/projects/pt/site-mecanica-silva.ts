import mecBanner from "../../../assets/images/ads/mecanica-banner.png";
import mecHero from "../../../assets/images/ads/mecanica-hero.jpg";
import type { ProjectContent } from "../../types";

export default {
  title: "Auto Mecânica Silva",
  theme: "dark",
  tags: ["html", "css", "javascript"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/site-mecanica-silva/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/site-mecanica-silva",
  description:
    "Projeto Hands On Work V (UNIVALI): website institucional responsivo criado para uma oficina mecânica fictícia.<br/><br/>Organizado com navegação responsiva, apresentação de serviços automotivos, galeria visual, seção sobre a oficina e interatividade em JavaScript.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: mecBanner,
        alt: "Tela inicial do site Auto Mecânica Silva",
        caption: "Página Principal",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: mecHero,
        alt: "Seção de destaque automotivo",
        caption: "Destaque de Serviços Automotivos",
      },
    },
  ],
} as const satisfies ProjectContent;
