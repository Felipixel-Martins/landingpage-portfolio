import cover from "../../../assets/images/projects/light-yagami-bot.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "Light Yagami Bot",
  theme: "dark",
  tags: ["node", "express"],
  live: "https://github.com/Maxorleans55/light-yagami",
  source: "https://github.com/Maxorleans55/light-yagami",
  description: "WhatsApp bot with AI chat through Gemini and OpenAI, media downloading, view-once saving and automatic status management.<br/><br/><b>Built with:</b> Node.js, Express, Baileys, Gemini, OpenAI.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "Light Yagami Bot", caption: "Node.js · Express" } },
  ],
} as const satisfies ProjectContent;
