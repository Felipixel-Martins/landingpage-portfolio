import imgBarbearia from "../../../assets/images/ads/barbearia-banner.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Barbearia Studio — Gestão & Agendamentos",
  theme: "dark",
  tags: ["react", "typescript", "tailwind", "firebase"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/app-barbearia/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/app-barbearia",
  description:
    "Aplicação web full-stack (React + TypeScript + Express + Firebase Firestore / Authentication + PWA) desenvolvida para centralizar a operação diária de uma barbearia.<br/><br/>Inclui página pública para solicitação de agendamentos sem necessidade de conta e painel administrativo completo para o barbeiro gerenciar horários, serviços e atendimento.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgBarbearia,
        alt: "Interface do sistema Barbearia Studio",
        caption: "Página inicial e agendamento online — Barbearia Studio",
      },
    },
  ],
} as const satisfies ProjectContent;
