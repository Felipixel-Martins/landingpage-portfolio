import thumbBarbearia from "../../../assets/images/ads/barbearia-banner.png";
import thumbColeta from "../../../assets/images/ads/coleta-banner.png";
import thumbCalculadora from "../../../assets/images/ads/calculadora.png";
import thumbUnidades from "../../../assets/images/ads/uc-banner.png";
import thumbMecanica from "../../../assets/images/ads/mecanica-banner.png";
import thumbRio from "../../../assets/images/ads/rio-banner.jpg";
import thumbCartaOng from "../../../assets/images/ads/carta-ong.png";
import thumbCombinadores from "../../../assets/images/ads/combinadores-css.png";
import thumbTigre from "../../../assets/images/ads/tigre.png";
import thumbFormulario from "../../../assets/images/ads/formulario-php.png";

import type { ProjectPreview } from "../../types";

export default [
  {
    title: "Barbearia Studio",
    slug: "app-barbearia",
    thumbnail: thumbBarbearia,
    description: "PWA full-stack para agendamentos e gestão de barbearia",
    tags: ["react", "typescript", "tailwind", "firebase"],
    category: "ADS • Full-Stack",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/app-barbearia/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/app-barbearia",
  },
  {
    title: "Coleta Seletiva Comunitária",
    slug: "app-community-recycling",
    thumbnail: thumbColeta,
    description: "App Flutter com Scrum e TDD para organização da coleta seletiva",
    tags: ["flutter", "dart", "git"],
    category: "ADS • Mobile & Web",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/app-community-recycling/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/app-community-recycling",
  },
  {
    title: "Calculadora Científica",
    slug: "calculadora",
    thumbnail: thumbCalculadora,
    description: "Calculadora web com trigonometria, logaritmos e manipulação DOM",
    tags: ["html", "css", "javascript"],
    category: "ADS • Web",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/calculadora/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/calculadora",
  },
  {
    title: "Unidades de Conservação",
    slug: "sistema-unidades-conservacao",
    thumbnail: thumbUnidades,
    description: "Hands On Work VI — CRUD ambiental completo com PHP e MySQL",
    tags: ["html", "css", "php", "mysql"],
    category: "HOW VI • UNIVALI",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/sistema-unidades-conservacao/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/sistema-unidades-conservacao",
  },
  {
    title: "Auto Mecânica Silva",
    slug: "site-mecanica-silva",
    thumbnail: thumbMecanica,
    description: "Hands On Work V — Site institucional responsivo para oficina automotiva",
    tags: ["html", "css", "javascript"],
    category: "HOW V • UNIVALI",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/site-mecanica-silva/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/site-mecanica-silva",
  },
  {
    title: "Viagem ao Rio de Janeiro",
    slug: "site-responsive",
    thumbnail: thumbRio,
    description: "Portal turístico responsivo construído com grid Bootstrap",
    tags: ["html", "css", "bootstrap"],
    category: "ADS • Responsivo",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/site-responsive/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/site-responsive",
  },
  {
    title: "Carta ONG — Amigos de Patas",
    slug: "carta-ong",
    thumbnail: thumbCartaOng,
    description: "Layout editorial e carta formal responsiva em HTML5 e CSS3",
    tags: ["html", "css"],
    category: "ADS • Layout",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/carta-ong/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/carta-ong",
  },
  {
    title: "Combinadores CSS",
    slug: "combinadores-css",
    thumbnail: thumbCombinadores,
    description: "Estudo prático de seletores combinadores e pseudo-classes",
    tags: ["html", "css"],
    category: "ADS • CSS3",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/combinadores-css/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/combinadores-css",
  },
  {
    title: "Tigre (Panthera tigris)",
    slug: "tigre-extincao",
    thumbnail: thumbTigre,
    description: "Página educativa sobre preservação da espécie em risco de extinção",
    tags: ["html", "css"],
    category: "ADS • HTML Semântico",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/tigre-extincao/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/tigre-extincao",
  },
  {
    title: "Formulário PHP",
    slug: "formulario-php",
    thumbnail: thumbFormulario,
    description: "Processamento de formulários HTML5 via POST/GET com PHP",
    tags: ["html", "css", "php"],
    category: "ADS • Back-end",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/formulario-php/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/formulario-php",
  },
] as const satisfies ProjectPreview[];
