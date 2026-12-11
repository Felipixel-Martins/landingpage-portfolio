import imgColeta from "../../../assets/images/ads/coleta-banner.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Coleta Seletiva Comunitária",
  theme: "dark",
  tags: ["flutter", "dart", "git"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/app-community-recycling/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/app-community-recycling",
  description:
    "Aplicativo desenvolvido em Flutter (Dart) no curso de ADS da UNIVALI com práticas ágeis (Scrum) e TDD.<br/><br/>Organiza e acompanha a coleta seletiva comunitária, oferecendo aos moradores consulta de cronogramas por bairro e canal direto para solicitação de coletas extraordinárias.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgColeta,
        alt: "Tela do aplicativo Coleta Seletiva Comunitária",
        caption: "Cadastro e seleção de bairro — Coleta Seletiva",
      },
    },
  ],
} as const satisfies ProjectContent;
