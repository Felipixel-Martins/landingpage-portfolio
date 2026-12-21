import cover from "../../../assets/images/projects/aeroquant-labs.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "AeroQuant Labs",
  theme: "dark",
  tags: ["next", "react", "typescript", "tailwind"],
  live: "https://aeroquant-labs.vercel.app",
  description: "Website for AeroQuant Labs, a team of young developers building tools that solve problems in society. Animated, themeable marketing site with a markdown-driven content section.<br/><br/><b>Built with:</b> Next.js, React, TypeScript, Tailwind CSS, Framer Motion.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "AeroQuant Labs", caption: "Next.js · React" } },
  ],
} as const satisfies ProjectContent;
