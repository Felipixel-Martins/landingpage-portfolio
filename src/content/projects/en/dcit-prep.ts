import cover from "../../../assets/images/projects/dcit-prep.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "DCIT Prep",
  theme: "dark",
  tags: ["javascript", "html", "css", "capacitor"],
  live: "https://os-quiz-sage.vercel.app",
  description: "Self-marking practice exams for University of Ghana DCIT courses, with timed papers, per-course scope and saved attempts. Hundreds of questions for Operating Systems and Multimedia & Web Design.<br/><br/><b>Built with:</b> JavaScript, HTML5, CSS3, Capacitor, Vercel.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "DCIT Prep", caption: "JavaScript · HTML5" } },
  ],
} as const satisfies ProjectContent;
