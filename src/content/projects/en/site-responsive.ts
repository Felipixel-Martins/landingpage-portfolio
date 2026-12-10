import rioBanner from "../../../assets/images/ads/rio-banner.jpg";
import rioCristo from "../../../assets/images/ads/rio-cristo.jpg";
import rioBondinho from "../../../assets/images/ads/rio-bondinho.jpg";
import rioEscadas from "../../../assets/images/ads/rio-escadas.jpg";
import rioPraia from "../../../assets/images/ads/rio-praia.webp";
import type { ProjectContent } from "../../types";

export default {
  title: "Rio de Janeiro Travel",
  theme: "light",
  tags: ["html", "css", "bootstrap"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/site-responsive/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/site-responsive",
  description:
    "Responsive web design exercise built with HTML5, CSS3, and Bootstrap's responsive grid system.<br/><br/>Presents a tourism guide to Rio de Janeiro showcasing Christ the Redeemer, Sugarloaf Cable Car, Selarón Steps, and iconic beaches across mobile and desktop viewports.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: rioBanner,
        alt: "Rio de Janeiro skyline",
        caption: "Cover — Rio de Janeiro",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: rioCristo,
        alt: "Christ the Redeemer",
        caption: "Christ the Redeemer",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: rioBondinho,
        alt: "Sugarloaf Cable Car",
        caption: "Sugarloaf Cable Car",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: rioEscadas,
        alt: "Selarón Steps",
        caption: "Selarón Steps",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: rioPraia,
        alt: "Rio de Janeiro beaches",
        caption: "Coastline & Beaches",
      },
    },
  ],
} as const satisfies ProjectContent;
