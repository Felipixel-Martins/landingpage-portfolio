import cover from "../../../assets/images/projects/father-s-day-web-app.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "Father's Day Web App",
  theme: "dark",
  tags: ["html", "css", "javascript", "firebase"],
  live: "https://father-s-day-366f2.web.app/",
  description: "Interactive web application to create personalized Father's Day messages, seal them in beautiful 3D envelopes, and share via unique links with Firebase backend.<br/><br/><b>Built with:</b> HTML5, CSS3, JavaScript, Firebase, UI/UX.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "Father's Day Web App", caption: "HTML5 · CSS3" } },
  ],
} as const satisfies ProjectContent;
