import cover from "../../../assets/images/projects/bud-go.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "BUD-GO",
  theme: "dark",
  tags: ["react-native"],
  live: "https://github.com/Maxorleans55/BUD-GO",
  source: "https://github.com/Maxorleans55/BUD-GO",
  description: "Cross-platform expense tracker for managing personal finances. Add, edit, and delete expenses, categorize transactions, and view summaries in a clean dashboard, with secure sign-in.<br/><br/><b>Built with:</b> React Native, Expo, Expo Router, Clerk Auth, Dashboard.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "BUD-GO", caption: "React Native · Expo" } },
  ],
} as const satisfies ProjectContent;
