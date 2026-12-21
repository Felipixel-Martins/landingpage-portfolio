import cover from "../../../assets/images/projects/gift-card-manager.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "Gift Card Manager",
  theme: "dark",
  tags: ["html", "css", "javascript", "node"],
  live: "https://github.com/Maxorleans55/project",
  source: "https://github.com/Maxorleans55/project",
  description: "Full-stack gift card management application with Node.js backend and browser-only alternative. Features CRUD operations, persistent JSON data storage, search functionality, and multiple payment platform cards.<br/><br/><b>Built with:</b> HTML5, CSS3, JavaScript, Node.js, Backend.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "Gift Card Manager", caption: "HTML5 · CSS3" } },
  ],
} as const satisfies ProjectContent;
