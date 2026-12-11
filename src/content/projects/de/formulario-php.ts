import imgForm from "../../../assets/images/ads/formulario-php.png";
import type { ProjectContent } from "../../types";

export default {
  title: "PHP-Formular",
  theme: "dark",
  tags: ["html", "css", "php"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/formulario-php/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/formulario-php",
  description:
    "Studienübung zur Anbindung von HTML5-Formularen an serverseitige PHP-Verarbeitung mit POST- und GET-Anfragen.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgForm,
        alt: "Vorschau PHP-Formular",
        caption: "PHP-Formularverarbeitung",
      },
    },
  ],
} as const satisfies ProjectContent;
