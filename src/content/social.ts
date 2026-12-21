export const social = [
  { url: "mailto:MaxwellOtsiwa61@gmail.com", name: "mail" },
  { url: "https://github.com/Maxorleans55", name: "github" },
  { url: "https://www.linkedin.com/in/maxwell-agyakwa-otsiwa-01643a3b2", name: "linkedin" },
  { url: "https://www.instagram.com/orleans9405", name: "instagram" },
] as const satisfies { url: string; name: "mail" | "github" | "instagram" | "linkedin" | "x" }[];
