import imgBarbearia from "../../../assets/images/ads/barbearia-banner.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Barbearia Studio — Verwaltung & Termine",
  theme: "dark",
  tags: ["react", "typescript", "tailwind", "firebase"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/app-barbearia/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/app-barbearia",
  description:
    "Full-Stack-PWA (React + TypeScript + Express + Firebase Firestore / Authentication) zur zentralen Verwaltung des täglichen Barbershop-Betriebs.<br/><br/>Bietet eine öffentliche Terminanfrage ohne Konto sowie ein privates Admin-Dashboard für Zeitpläne und Services.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgBarbearia,
        alt: "Barbearia Studio Oberfläche",
        caption: "Startseite und Online-Terminbuchung — Barbearia Studio",
      },
    },
  ],
} as const satisfies ProjectContent;
