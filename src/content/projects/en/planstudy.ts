import cover from "../../../assets/images/projects/planstudy.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "PlanStudy",
  theme: "dark",
  tags: ["react", "typescript", "vite", "supabase", "tailwind"],
  live: "https://planstudy-test1.vercel.app",
  description: "<b>AeroQuant Labs</b><br/><br/>AI study planner: drop in a course outline PDF and it pulls out topics and exam date in the browser, then Gemini builds a dated study schedule with a focus timer and progress tracking.<br/><br/><b>Built with:</b> React, TypeScript, Vite, Supabase, Gemini, Tailwind, Vitest.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "PlanStudy", caption: "AeroQuant Labs" } },
  ],
} as const satisfies ProjectContent;
