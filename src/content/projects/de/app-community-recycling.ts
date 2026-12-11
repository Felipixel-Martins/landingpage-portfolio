import imgColeta from "../../../assets/images/ads/coleta-banner.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Kommunale Wertstoffsammlung",
  theme: "dark",
  tags: ["flutter", "dart", "git"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/app-community-recycling/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/app-community-recycling",
  description:
    "Mit Flutter (Dart) im ADS-Studiengang an der UNIVALI nach Scrum und TDD entwickelte Anwendung.<br/><br/>Hilft Bewohnern, Abholzeiten nach Stadtteil einzusehen und Sonderabholungen direkt anzufragen.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgColeta,
        alt: "App-Ansicht Coleta Seletiva Comunitária",
        caption: "Registrierung & Stadtteilauswahl — Coleta Seletiva",
      },
    },
  ],
} as const satisfies ProjectContent;
