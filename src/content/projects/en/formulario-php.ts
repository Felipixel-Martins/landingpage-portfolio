import imgForm from "../../../assets/images/ads/formulario-php.png";
import type { ProjectContent } from "../../types";

export default {
  title: "PHP Form Handler",
  theme: "dark",
  tags: ["html", "css", "php"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/formulario-php/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/formulario-php",
  description:
    "Academic exercise connecting HTML5 forms with server-side PHP request processing.<br/><br/>Covers POST and GET submission workflows, input validation, and structured output rendering.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgForm,
        alt: "PHP Form preview",
        caption: "PHP Submission & Response Flow",
      },
    },
  ],
} as const satisfies ProjectContent;
