import type { Locale } from "../../i18n/types";

export const projectIds = [
  "app-barbearia",
  "app-community-recycling",
  "calculadora",
  "sistema-unidades-conservacao",
  "site-mecanica-silva",
  "site-responsive",
  "carta-ong",
  "combinadores-css",
  "tigre-extincao",
  "formulario-php",
];

function simplifyModules(glob: Record<string, any>) {
  const result: Record<string, any> = {};
  for (const [path, mod] of Object.entries(glob)) {
    const match = path.match(/\/([a-z0-9_-]+)\.ts$/i);
    if (match) result[match[1] as string] = mod;
  }
  return result;
}

export const projectModules = {
  de: simplifyModules(import.meta.glob("./de/*.ts", { eager: true })),
  en: simplifyModules(import.meta.glob("./en/*.ts", { eager: true })),
  pt: simplifyModules(import.meta.glob("./pt/*.ts", { eager: true })),
} as const satisfies Record<Locale, Record<string, any>>;
