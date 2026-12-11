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
    "Hands On Work V (UNIVALI) Projekt: eine responsive Unternehmenswebsite für eine fiktive Kfz-Werkstatt.<br/><br/>Enthält mobile Navigation, Serviceübersicht, Bildergalerie und interaktive Elemente mit JavaScript.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: mecBanner,
        alt: "Startseite Auto Mecânica Silva",
        caption: "Startseite",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: mecHero,
        alt: "Kfz-Servicebereich",
        caption: "Kfz-Dienstleistungen",
      },
    },
  ],
} as const satisfies ProjectContent;
