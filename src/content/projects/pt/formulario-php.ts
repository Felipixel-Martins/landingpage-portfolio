import imgForm from "../../../assets/images/ads/formulario-php.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Formulário PHP",
  theme: "dark",
  tags: ["html", "css", "php"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/formulario-php/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/formulario-php",
  description:
    "Trabalho prático voltado à integração de formulários HTML5 com processamento no lado do servidor em PHP.<br/><br/>Explora envio via métodos POST e GET, validação de campos obrigatórios e retorno estruturado dos dados submetidos pelo usuário.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgForm,
        alt: "Visualização do Formulário PHP",
        caption: "Fluxo de Envio e Resposta PHP",
      },
    },
  ],
} as const satisfies ProjectContent;
