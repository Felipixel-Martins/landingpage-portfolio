import cover from "../../../assets/images/projects/harrison-birthday.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "Harrison Birthday",
  theme: "dark",
  tags: ["html", "css", "javascript", "gsap"],
  live: "https://harrison-birthday.vercel.app/",
  description: "Animated interactive birthday celebration page featuring confetti cannons, fireworks animations, floating balloons, media gallery with lightbox, and background music controls.<br/><br/><b>Built with:</b> HTML5, CSS3, JavaScript, GSAP, Animations.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "Harrison Birthday", caption: "HTML5 · CSS3" } },
  ],
} as const satisfies ProjectContent;
