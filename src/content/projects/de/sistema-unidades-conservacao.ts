import ucBanner from "../../../assets/images/ads/uc-banner.png";
import ucReserva from "../../../assets/images/ads/uc-reserva.jpg";
import ucRio from "../../../assets/images/ads/uc-rio.png";
import ucSerra from "../../../assets/images/ads/uc-serra.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Naturschutzgebiete-System",
  theme: "dark",
  tags: ["html", "css", "php", "mysql"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/sistema-unidades-conservacao/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/sistema-unidades-conservacao",
  description:
    "Hands On Work VI (UNIVALI) Projekt in Zusammenarbeit mit Geovana Vargas Casarin.<br/><br/>Full-Stack-Webanwendung mit PHP und MySQL für vollständige CRUD-Verwaltung von Naturschutzgebieten, Flora/Fauna-Katalogen, Mitteilungen und Besucherverwaltung.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: ucBanner,
        alt: "Hauptansicht des Naturschutzgebiete-Systems",
        caption: "Systemübersicht",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: ucReserva,
        alt: "Registriertes Schutzgebiet",
        caption: "Schutzgebiets-Katalog",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: ucRio,
        alt: "Fluss-Schutzgebiet",
        caption: "Fluss- und Beckenbereiche",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: ucSerra,
        alt: "Berg-Schutzgebiet",
        caption: "Bergreservate & Wanderwege",
      },
    },
  ],
} as const satisfies ProjectContent;
