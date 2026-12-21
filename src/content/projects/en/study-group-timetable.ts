import cover from "../../../assets/images/projects/study-group-timetable.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "Study Group Timetable",
  theme: "dark",
  tags: ["html", "css", "javascript"],
  live: "https://github.com/Maxorleans55/study-group-timetable-",
  source: "https://github.com/Maxorleans55/study-group-timetable-",
  description: "Personal study group timetable application for statistics and computer science students. Organize and manage study sessions with an intuitive scheduling interface and clean, responsive design.<br/><br/><b>Built with:</b> HTML5, CSS3, JavaScript, Scheduling, Education.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "Study Group Timetable", caption: "HTML5 · CSS3" } },
  ],
} as const satisfies ProjectContent;
