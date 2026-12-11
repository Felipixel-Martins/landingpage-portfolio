import mecBanner from "../../../assets/images/ads/mecanica-banner.png";
import mecHero from "../../../assets/images/ads/mecanica-hero.jpg";
import type { ProjectContent } from "../../types";

export default {
  title: "Auto Mecânica Silva",
  theme: "dark",
  tags: ["html", "css", "javascript"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/site-mecanica-silva/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/site-mecanica-silva",
  description:
    "Hands On Work V (UNIVALI) project: a responsive institutional website designed for a fictional automotive workshop.<br/><br/>Features mobile-friendly navigation, automotive service highlights, visual gallery sections, company background, and JavaScript interactivity.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: mecBanner,
        alt: "Auto Mecânica Silva home screen",
        caption: "Landing Page",
      },
    },
    {
      type: "media",
      props: {
        type: "image",
        src: mecHero,
        alt: "Automotive workshop highlight section",
        caption: "Automotive Services Showcase",
      },
    },
  ],
} as const satisfies ProjectContent;
