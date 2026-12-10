export type TagVariant =
  | "three"
  | "websockets"
  | "react"
  | "redis"
  | "gray"
  | "html"
  | "css"
  | "javascript"
  | "typescript"
  | "node"
  | "next"
  | "kubernetes"
  | "postgresql"
  | "ogl"
  | "glsl"
  | "php"
  | "mysql"
  | "bootstrap"
  | "figma"
  | "git";

export const tagLabels = {
  three: "Three.js",
  websockets: "WebSockets",
  react: "React",
  redis: "Redis",
  gray: "Gray",
  html: "HTML5",
  css: "CSS3",
  javascript: "JavaScript",
  typescript: "TypeScript",
  node: "Node.js",
  next: "Next.js",
  kubernetes: "Kubernetes",
  postgresql: "PostgreSQL",
  ogl: "OGL.js",
  glsl: "GLSL",
  php: "PHP",
  mysql: "MySQL",
  bootstrap: "Bootstrap",
  figma: "Figma",
  git: "Git",
} as const satisfies Record<TagVariant, string>;
