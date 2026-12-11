import imgTigre from "../../../assets/images/ads/tigre.png";
import type { ProjectContent } from "../../types";

export default {
  title: "Tiger (Panthera tigris)",
  theme: "dark",
  tags: ["html", "css"],
  live: "https://felipixel-martins.github.io/ads-responsive-web-development/tigre-extincao/",
  source: "https://github.com/Felipixel-Martins/ads-responsive-web-development/tree/main/tigre-extincao",
  description:
    "Educational webpage built with semantic HTML5 and CSS3 raising awareness about the endangered tiger (Panthera tigris).<br/><br/>Structured into clear thematic sections with balanced visual contrast and responsive reading flow across devices.",
  components: [
    {
      type: "media",
      props: {
        type: "image",
        src: imgTigre,
        alt: "Tiger Panthera tigris informational page",
        caption: "Wildlife Preservation Article",
      },
    },
  ],
} as const satisfies ProjectContent;
