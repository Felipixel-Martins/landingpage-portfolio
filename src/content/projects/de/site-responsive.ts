import rioBanner from "../../../assets/images/ads/rio-banner.jpg";
import rioCristo from "../../../assets/images/ads/rio-cristo.jpg";
import rioBondinho from "../../../assets/images/ads/rio-bondinho.jpg";
import rioEscadas from "../../../assets/images/ads/rio-escadas.jpg";
import rioPraia from "../../../assets/images/ads/rio-praia.webp";
import type { ProjectContent } from "../../types";

export default {
  title: "Reise nach Rio de Janeiro",
  theme: "light",
  tags: ["html", "css", "bootstrap"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/site-responsive/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/site-responsive",
  description:
    "Responsives Webdesign-Projekt mit HTML5, CSS3 und dem Bootstrap-Grid-System.<br/><br/>Präsentiert einen Reiseführer für Rio de Janeiro mit Christusstatue, Zuckerhut-Seilbahn, Escadaria Selarón und berühmten Stränden.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: rioBanner,
        alt: "Panorama von Rio de Janeiro",
        caption: "Titelbild — Rio de Janeiro",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: rioCristo,
        alt: "Christusstatue",
        caption: "Cristo Redentor",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: rioBondinho,
        alt: "Zuckerhut-Seilbahn",
        caption: "Zuckerhut-Seilbahn",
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
        alt: "Strände in Rio de Janeiro",
        caption: "Küste & Strände",
      },
    },
  ],
} as const satisfies ProjectContent;
