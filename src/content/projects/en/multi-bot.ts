import cover from "../../../assets/images/projects/multi-bot.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "Multi-Bot",
  theme: "dark",
  tags: ["typescript", "node", "prisma", "mongodb", "vue", "docker"],
  live: "https://github.com/Maxorleans55/multi-bot",
  source: "https://github.com/Maxorleans55/multi-bot",
  description: "Multi-session WhatsApp bot with a plugin command system, media downloads from Instagram, TikTok and YouTube, sticker creation, auto-reconnect and a Vue dashboard.<br/><br/><b>Built with:</b> TypeScript, Node.js, Baileys, Prisma, MongoDB, Vue 3, Docker.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "Multi-Bot", caption: "TypeScript · Node.js" } },
  ],
} as const satisfies ProjectContent;
