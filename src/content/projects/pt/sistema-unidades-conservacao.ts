import ucBanner from "../../../assets/images/ads/uc-banner.png";
import ucReserva from "../../../assets/images/ads/uc-reserva.jpg";
import ucRio from "../../../assets/images/ads/uc-rio.png";
import ucSerra from "../../../assets/images/ads/uc-serra.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Unidades de Conservação",
  theme: "dark",
  tags: ["html", "css", "php", "mysql"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/sistema-unidades-conservacao/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/sistema-unidades-conservacao",
  description:
    "Projeto Hands On Work VI (UNIVALI) desenvolvido em parceria com Geovana Vargas Casarin.<br/><br/>Sistema web completo com backend em PHP e banco relacional MySQL para cadastro, consulta, atualização e remoção (CRUD) de unidades de conservação ambiental, catálogo de fauna e flora, comunicados e gestão de visitas.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: ucBanner,
        alt: "Tela principal do Sistema de Unidades de Conservação",
        caption: "Visão Geral do Sistema",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: ucReserva,
        alt: "Reserva ecológica cadastrada",
        caption: "Catálogo de Reservas Ecológicas",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: ucRio,
        alt: "Parque ambiental fluvial",
        caption: "Unidades Fluviais e Bacias",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: ucSerra,
        alt: "Parque da Serra",
        caption: "Unidades Serranas e Trilhas",
      },
    },
  ],
} as const satisfies ProjectContent;
