export const social = [
  { url: "mailto:felipe.gios@hotmail.com", name: "mail" },
  { url: "https://github.com/Felipixel-Martins", name: "github" },
  { url: "https://www.linkedin.com/in/felipe-martins-f7n1b2/", name: "linkedin" },
] as const satisfies { url: string; name: "mail" | "github" | "instagram" | "linkedin" | "x" }[];
