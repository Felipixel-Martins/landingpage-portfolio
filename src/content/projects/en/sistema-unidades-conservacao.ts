import ucBanner from "../../../assets/images/ads/uc-banner.png";
import ucReserva from "../../../assets/images/ads/uc-reserva.jpg";
import ucRio from "../../../assets/images/ads/uc-rio.png";
import ucSerra from "../../../assets/images/ads/uc-serra.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Conservation Units System",
  theme: "dark",
  tags: ["html", "css", "php", "mysql"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/sistema-unidades-conservacao/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/sistema-unidades-conservacao",
  description:
    "Hands On Work VI (UNIVALI) project built in collaboration with Geovana Vargas Casarin.<br/><br/>Full-stack web application using PHP and MySQL to manage full CRUD records for environmental conservation units, fauna/flora catalogs, public notices, and visitor management.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: ucBanner,
        alt: "Conservation Units System main view",
        caption: "System Overview",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: ucReserva,
        alt: "Registered ecological reserve",
        caption: "Ecological Reserve Catalog",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: ucRio,
        alt: "River conservation park",
        caption: "Fluvial Conservation Units",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: ucSerra,
        alt: "Mountain conservation park",
        caption: "Mountain Reserves & Trails",
      },
    },
  ],
} as const satisfies ProjectContent;
