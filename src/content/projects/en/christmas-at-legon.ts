import cover from "../../../assets/images/projects/christmas-at-legon.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "Christmas at Legon",
  theme: "dark",
  tags: ["three", "javascript", "capacitor", "unity"],
  live: "http://alive-school.me/ug-legon/",
  description: "3D Christmas experience of the University of Ghana, Legon campus built from open map data, plus a Christmas village. Ships to the web, Android and iOS, with CI builds for each.<br/><br/><b>Built with:</b> Three.js, JavaScript, Capacitor, Unity (C#), GitHub Actions.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "Christmas at Legon", caption: "Three.js · JavaScript" } },
  ],
} as const satisfies ProjectContent;
