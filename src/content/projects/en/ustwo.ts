import cover from "../../../assets/images/projects/ustwo.jpg";
import type { ProjectContent } from "../../types";
export default {
  title: "UsTwo",
  theme: "dark",
  tags: ["react-native", "typescript"],
  live: "https://github.com/Maxorleans55/e2ee-couple-app",
  source: "https://github.com/Maxorleans55/e2ee-couple-app",
  description: "Private, end-to-end encrypted messaging app for two people. Signal Protocol (X3DH + Double Ratchet) encryption, keys in the device keychain, and an encrypted SQLCipher message store.<br/><br/><b>Built with:</b> React Native, Expo, TypeScript, Signal Protocol, SQLCipher, Zustand.",
  components: [
    { type: "media", props: { type: "image", src: cover, alt: "UsTwo", caption: "React Native · Expo" } },
  ],
} as const satisfies ProjectContent;
