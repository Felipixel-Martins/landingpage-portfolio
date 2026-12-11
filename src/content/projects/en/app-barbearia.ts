import imgBarbearia from "../../../assets/images/ads/barbearia-banner.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Barbearia Studio — Booking & Management",
  theme: "dark",
  tags: ["react", "typescript", "tailwind", "firebase"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/app-barbearia/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/app-barbearia",
  description:
    "Full-stack PWA (React + TypeScript + Express + Firebase Firestore / Authentication) designed to streamline daily barbershop operations.<br/><br/>Features a frictionless public booking page without requiring login alongside a private admin dashboard for schedule and service management.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgBarbearia,
        alt: "Barbearia Studio interface",
        caption: "Landing page and online booking — Barbearia Studio",
      },
    },
  ],
} as const satisfies ProjectContent;
