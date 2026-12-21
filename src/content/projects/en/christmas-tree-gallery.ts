import cover from "../../../assets/images/projects/christmas-tree-gallery.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "Christmas Tree Gallery",
  theme: "dark",
  tags: ["react", "typescript", "three"],
  live: "https://github.com/Maxorleans55/christmas-tree-gallery",
  source: "https://github.com/Maxorleans55/christmas-tree-gallery",
  description: "Interactive 3D Christmas tree that hangs photos and videos as polaroids. Hand-gesture control through the webcam, browser-saved edits, and PNG or video capture of the scene.<br/><br/><b>Built with:</b> React, TypeScript, React Three Fiber, MediaPipe, IndexedDB.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "Christmas Tree Gallery", caption: "React · TypeScript" } },
  ],
} as const satisfies ProjectContent;
