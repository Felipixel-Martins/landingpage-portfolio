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
    description: "Full-Stack-PWA für Barbershop-Termine und Verwaltung",
    tags: ["react", "typescript", "tailwind", "firebase"],
    category: "ADS • Full-Stack",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/app-barbearia/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/app-barbearia",
  },
  {
    title: "Kommunale Wertstoffsammlung",
    slug: "app-community-recycling",
    thumbnail: thumbColeta,
    description: "Flutter-App mit Scrum und TDD für Wertstoffsammlung",
    tags: ["flutter", "dart", "git"],
    category: "ADS • Mobile & Web",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/app-community-recycling/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/app-community-recycling",
  },
  {
    title: "Wissenschaftlicher Rechner",
    slug: "calculadora",
    thumbnail: thumbCalculadora,
    description: "Web-Rechner mit Trigonometrie, Logarithmen und DOM-Logik",
    tags: ["html", "css", "javascript"],
    category: "ADS • Web",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/calculadora/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/calculadora",
  },
  {
    title: "Naturschutzgebiete-System",
    slug: "sistema-unidades-conservacao",
    thumbnail: thumbUnidades,
    description: "Hands On Work VI — Umwelt-CRUD-Plattform mit PHP & MySQL",
    tags: ["html", "css", "php", "mysql"],
    category: "HOW VI • UNIVALI",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/sistema-unidades-conservacao/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/sistema-unidades-conservacao",
  },
  {
    title: "Auto Mecânica Silva",
    slug: "site-mecanica-silva",
    thumbnail: thumbMecanica,
    description: "Hands On Work V — Responsive Website für eine Kfz-Werkstatt",
    tags: ["html", "css", "javascript"],
    category: "HOW V • UNIVALI",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/site-mecanica-silva/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/site-mecanica-silva",
  },
  {
    title: "Reise nach Rio de Janeiro",
    slug: "site-responsive",
    thumbnail: thumbRio,
    description: "Responsiver Reiseführer mit Bootstrap-Grid-System",
    tags: ["html", "css", "bootstrap"],
    category: "ADS • Responsiv",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/site-responsive/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/site-responsive",
  },
  {
    title: "NGO-Brief — Amigos de Patas",
    slug: "carta-ong",
    thumbnail: thumbCartaOng,
    description: "Formales Brieflayout in HTML5 und CSS3",
    tags: ["html", "css"],
    category: "ADS • Layout",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/carta-ong/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/carta-ong",
  },
  {
    title: "CSS-Kombinatoren",
    slug: "combinadores-css",
    thumbnail: thumbCombinadores,
    description: "Praxisübung zu CSS-Kombinatoren und Pseudoklassen",
    tags: ["html", "css"],
    category: "ADS • CSS3",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/combinadores-css/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/combinadores-css",
  },
  {
    title: "Tiger (Panthera tigris)",
    slug: "tigre-extincao",
    thumbnail: thumbTigre,
    description: "Informationsseite zum Schutz gefährdeter Tigerarten",
    tags: ["html", "css"],
    category: "ADS • Semantisches HTML",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/tigre-extincao/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/tigre-extincao",
  },
  {
    title: "PHP-Formular",
    slug: "formulario-php",
    thumbnail: thumbFormulario,
    description: "HTML5-Formularverarbeitung mit PHP POST/GET",
    tags: ["html", "css", "php"],
    category: "ADS • Back-end",
    live: "https://felipixel-martins.github.io/ads-responsive-web-development/formulario-php/",
    source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/formulario-php",
  },
] as const satisfies ProjectPreview[];
