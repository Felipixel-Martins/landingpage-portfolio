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
    description: "Full-stack PWA for barbershop booking and management",
    tags: ["react", "typescript", "tailwind", "firebase"],
    category: "ADS • Full-Stack",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/app-barbearia/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/app-barbearia",
  },
  {
    title: "Community Selective Recycling",
    slug: "app-community-recycling",
    thumbnail: thumbColeta,
    description: "Flutter app built with Scrum and TDD for community recycling",
    tags: ["flutter", "dart", "git"],
    category: "ADS • Mobile & Web",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/app-community-recycling/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/app-community-recycling",
  },
  {
    title: "Scientific Calculator",
    slug: "calculadora",
    thumbnail: thumbCalculadora,
    description: "Web calculator with trigonometry, logarithms, and DOM logic",
    tags: ["html", "css", "javascript"],
    category: "ADS • Web",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/calculadora/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/calculadora",
  },
  {
    title: "Conservation Units System",
    slug: "sistema-unidades-conservacao",
    thumbnail: thumbUnidades,
    description: "Hands On Work VI — Environmental CRUD platform in PHP & MySQL",
    tags: ["html", "css", "php", "mysql"],
    category: "HOW VI • UNIVALI",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/sistema-unidades-conservacao/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/sistema-unidades-conservacao",
  },
  {
    title: "Auto Mecânica Silva",
    slug: "site-mecanica-silva",
    thumbnail: thumbMecanica,
    description: "Hands On Work V — Responsive auto repair shop showcase website",
    tags: ["html", "css", "javascript"],
    category: "HOW V • UNIVALI",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/site-mecanica-silva/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/site-mecanica-silva",
  },
  {
    title: "Rio de Janeiro Travel",
    slug: "site-responsive",
    thumbnail: thumbRio,
    description: "Responsive tourism guide built with Bootstrap grid system",
    tags: ["html", "css", "bootstrap"],
    category: "ADS • Responsive",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/site-responsive/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/site-responsive",
  },
  {
    title: "NGO Letter — Amigos de Patas",
    slug: "carta-ong",
    thumbnail: thumbCartaOng,
    description: "Formal NGO letter layout and styling in HTML5 and CSS3",
    tags: ["html", "css"],
    category: "ADS • Layout",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/carta-ong/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/carta-ong",
  },
  {
    title: "CSS Combinators",
    slug: "combinadores-css",
    thumbnail: thumbCombinadores,
    description: "Interactive exercise on CSS combinator selectors and pseudo-classes",
    tags: ["html", "css"],
    category: "ADS • CSS3",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/combinadores-css/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/combinadores-css",
  },
  {
    title: "Tiger (Panthera tigris)",
    slug: "tigre-extincao",
    thumbnail: thumbTigre,
    description: "Educational webpage raising awareness about endangered tigers",
    tags: ["html", "css"],
    category: "ADS • Semantic HTML",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/tigre-extincao/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/tigre-extincao",
  },
  {
    title: "PHP Form Handler",
    slug: "formulario-php",
    thumbnail: thumbFormulario,
    description: "HTML5 form submission and server-side POST/GET handling in PHP",
    tags: ["html", "css", "php"],
    category: "ADS • Back-end",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/formulario-php/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/formulario-php",
  },
] as const satisfies ProjectPreview[];
