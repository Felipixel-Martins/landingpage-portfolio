import cover from "../../../assets/images/projects/plus-one-wings.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "+1 Wings",
  theme: "dark",
  tags: ["lua", "git"],
  live: "https://github.com/SecureDatabase-Inc/Roblox-plus-one-wings",
  source: "https://github.com/SecureDatabase-Inc/Roblox-plus-one-wings",
  description: "<b>Co-developer</b><br/><br/>Roblox simulator game where every tap adds Wing Power: eight sky worlds, ring races, pets and rebirths. The whole game, map and UI included, is built from code and rebuilt by CI on every push.<br/><br/><b>Built with:</b> Luau, Roblox Studio, Rojo, GitHub Actions.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "+1 Wings", caption: "Co-developer" } },
  ],
} as const satisfies ProjectContent;
