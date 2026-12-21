import { ref } from "vue";
import type { Locale } from "../../i18n/types";
import type { TagVariant } from "../../components/tagVariants";
import type { ProjectContent, ProjectPreview } from "../types";

const GITHUB_OWNER = "Maxorleans55";
const GITHUB_ADS_REPO = "ads-responsive-web-development";
const GITHUB_BRANCH = "main";
const GITHUB_API_ADS_ROOT = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_ADS_REPO}/contents`;
const GITHUB_ADS_TREE_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_ADS_REPO}/git/trees/${GITHUB_BRANCH}?recursive=1`;
const GITHUB_ADS_RAW_BASE = `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_ADS_REPO}/${GITHUB_BRANCH}`;
const GITHUB_USER_REPOS_URL = `https://api.github.com/users/${GITHUB_OWNER}/repos?per_page=100&sort=updated`;
export const GITHUB_PAGES_BASE = `https://${GITHUB_OWNER.toLowerCase()}.github.io/${GITHUB_ADS_REPO}`;

export const PERSONAL_SLUG_PREFIX = "repo-";

const CACHE_TTL_MS = 5 * 60 * 1000;
const PERSONAL_CACHE_TTL_MS = 15 * 60 * 1000;
const ADS_CACHE_PREFIX = "ads_github_sync_v2_";
const PERSONAL_CACHE_PREFIX = "personal_github_sync_v1_";

const IGNORED_ADS_DIRS = new Set([".git", ".github", "node_modules", "assets", "images", "img", "dist"]);
const IGNORED_PERSONAL_REPOS = new Set([
  GITHUB_ADS_REPO.toLowerCase(),
  GITHUB_OWNER.toLowerCase(),
]);

const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|svg)$/i;
const COVER_NAME_RE = /(preview|capa|cover|banner|tela|screenshot|print|home|thumb|og[-_]?image|opengraph|hero)/i;
const ICON_NAME_RE = /(favicon|apple-touch|pwa-|maskable|mipmap|ic_launcher|badge|shields\.io|icon[-_.]?\d)/i;

interface GithubEntry {
  name: string;
  path: string;
  type: "file" | "dir";
  download_url: string | null;
}

interface GitTreeItem {
  path: string;
  type: "blob" | "tree";
}

interface GithubUserRepo {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  has_pages: boolean;
  language: string | null;
  topics?: string[];
  default_branch?: string;
  stargazers_count?: number;
  fork?: boolean;
  archived?: boolean;
  updated_at?: string;
}

interface SyncedDynamicEntry {
  preview: ProjectPreview;
  content: ProjectContent;
}

interface CachePayload {
  timestamp: number;
  entries: Record<string, SyncedDynamicEntry>;
}

interface PersonalCachePayload {
  timestamp: number;
  order: string[];
  entries: Record<string, SyncedDynamicEntry>;
}

export const githubSyncLoading = ref(false);
export const githubLastSyncedAt = ref<number | null>(null);

const adsMemoryCache: Partial<Record<Locale, CachePayload>> = {};
const personalMemoryCache: Partial<Record<Locale, PersonalCachePayload>> = {};

export const isPersonalProjectSlug = (slug: string): boolean => slug.startsWith(PERSONAL_SLUG_PREFIX);

export const getRepoNameFromSlug = (slug: string): string =>
  isPersonalProjectSlug(slug) ? slug.slice(PERSONAL_SLUG_PREFIX.length) : slug;

export const getProjectLiveUrl = (slug: string, explicitLive?: string): string => {
  if (explicitLive) return explicitLive;
  if (isPersonalProjectSlug(slug)) {
    const repoName = getRepoNameFromSlug(slug);
    return `https://github.com/${GITHUB_OWNER}/${encodeURIComponent(repoName)}`;
  }
  return `${GITHUB_PAGES_BASE}/${encodeURIComponent(slug)}/`;
};

const formatSlugTitle = (slug: string): string => {
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const escapeXml = (str: string): string =>
  str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const createFallbackThumbnail = (title: string, tags: TagVariant[], badge = "ADS • GITHUB"): string => {
  const safeTitle = escapeXml(title.slice(0, 34));
  const tagText = escapeXml(tags.map((t) => t.toUpperCase()).join("  •  ") || badge);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#bg)"/>
    <rect x="64" y="64" width="1152" height="592" rx="28" fill="#090d16" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="3"/>
    <circle cx="122" cy="122" r="10" fill="#ef4444"/>
    <circle cx="156" cy="122" r="10" fill="#f59e0b"/>
    <circle cx="190" cy="122" r="10" fill="#22c55e"/>
    <text x="640" y="340" text-anchor="middle" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="62" font-weight="800">${safeTitle}</text>
    <text x="640" y="420" text-anchor="middle" fill="#38bdf8" font-family="monospace" font-size="28" font-weight="700">${tagText}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const detectTagsFromFiles = (
  filePaths: string[],
  language?: string | null,
  topics: string[] = [],
): TagVariant[] => {
  const tags = new Set<TagVariant>();

  const lang = language?.toLowerCase();
  if (lang === "typescript") tags.add("typescript");
  if (lang === "javascript") tags.add("javascript");
  if (lang === "html") tags.add("html");
  if (lang === "css" || lang === "scss") tags.add("css");
  if (lang === "php") tags.add("php");
  if (lang === "dart") tags.add("flutter");
  if (lang === "vue") tags.add("vue");
  if (lang === "python") tags.add("python");

  for (const topic of topics) {
    const t = topic.toLowerCase();
    if (t.includes("react")) tags.add("react");
    if (t.includes("next")) tags.add("next");
    if (t.includes("vue")) tags.add("vue");
    if (t.includes("three")) tags.add("three");
    if (t.includes("tailwind")) tags.add("tailwind");
    if (t.includes("firebase")) tags.add("firebase");
    if (t.includes("flutter")) tags.add("flutter");
    if (t.includes("node")) tags.add("node");
    if (t.includes("postgres")) tags.add("postgresql");
    if (t.includes("mysql")) tags.add("mysql");
    if (t.includes("vite")) tags.add("vite");
    if (t.includes("python")) tags.add("python");
  }

  for (const raw of filePaths) {
    const path = raw.toLowerCase();
    if (path.endsWith(".html") || path.endsWith(".htm")) tags.add("html");
    if (path.endsWith(".css") || path.endsWith(".scss")) tags.add("css");
    if (path.endsWith(".js") || path.endsWith(".mjs")) tags.add("javascript");
    if (path.endsWith(".ts") || path.endsWith(".tsx")) tags.add("typescript");
    if (path.endsWith(".jsx") || path.endsWith(".tsx")) tags.add("react");
    if (path.endsWith(".vue")) tags.add("vue");
    if (path.endsWith(".php")) tags.add("php");
    if (path.endsWith(".sql")) tags.add("mysql");
    if (path.endsWith(".py")) tags.add("python");
    if (path.endsWith(".dart") || path.endsWith("pubspec.yaml")) tags.add("flutter");
    if (path.includes("next.config")) tags.add("next");
    if (path.includes("vite.config")) tags.add("vite");
    if (path.includes("firebase")) tags.add("firebase");
    if (path.includes("tailwind")) tags.add("tailwind");
    if (path.includes("bootstrap")) tags.add("bootstrap");
  }

  if (!tags.size) {
    tags.add("git");
  }
  return Array.from(tags).slice(0, 5);
};

interface ParsedReadme {
  heading?: string;
  summary?: string;
  imagePaths: string[];
}

const parseReadme = (raw: string): ParsedReadme => {
  const imagePaths: string[] = [];
  const mdImgRe = /!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const htmlImgRe = /<img[^>]+src=["']([^"']+)["']/gi;

  for (const m of raw.matchAll(mdImgRe)) {
    if (m[1]) imagePaths.push(m[1].trim());
  }
  for (const m of raw.matchAll(htmlImgRe)) {
    if (m[1]) imagePaths.push(m[1].trim());
  }

  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  let heading: string | undefined;
  const bodyLines: string[] = [];

  for (const line of lines) {
    if (!heading && line.startsWith("#")) {
      const candidate = line.replace(/^#+\s*/, "").trim();
      if (!/^preview/i.test(candidate)) {
        heading = candidate;
      }
      continue;
    }
    if (!line.startsWith("#") && !line.startsWith("!") && !line.startsWith("```") && !line.startsWith("<")) {
      const cleaned = line
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[*_`]/g, "")
        .trim();
      if (cleaned.length > 14 && !/^link\s+page:/i.test(cleaned)) {
        bodyLines.push(cleaned);
      }
    }
    if (bodyLines.length >= 2) break;
  }

  return {
    heading,
    summary: bodyLines.join(" ").slice(0, 260) || undefined,
    imagePaths,
  };
};

const normalizeRepoRelativePath = (folderPrefix: string, refPath: string): string | null => {
  if (/^https?:\/\//i.test(refPath)) return refPath;
  const clean = refPath.split(/[?#]/)[0]?.replace(/^\.\//, "").replace(/^\/+/, "");
  if (!clean) return null;
  if (!folderPrefix) return clean;
  if (clean.startsWith(`${folderPrefix}/`)) return clean;
  return `${folderPrefix}/${clean}`;
};

const scoreImageCandidate = (path: string, readmeMatchSet: Set<string>): number => {
  const lower = path.toLowerCase();
  let score = 0;

  if (readmeMatchSet.has(path)) score += 100;
  if (COVER_NAME_RE.test(lower)) score += 55;
  if (/\/(assets\/images|screenshots?|prints?|img|images|assets|meta)\//i.test(lower)) score += 20;
  if (/\.(png|webp|jpe?g)$/i.test(lower)) score += 10;
  if (ICON_NAME_RE.test(lower)) score -= 120;
  if (/\/(android|ios|linux|macos|windows|node_modules)\//i.test(lower)) score -= 80;
  if (lower.endsWith(".svg")) score -= 35;

  return score;
};

const collectImagesRecursivelyViaContents = async (slug: string, maxDepth = 2): Promise<string[]> => {
  const collected: string[] = [];
  const queue: Array<{ apiPath: string; depth: number }> = [{ apiPath: slug, depth: 0 }];

  while (queue.length > 0) {
    const current = queue.shift()!;
    try {
      const res = await fetch(`${GITHUB_API_ADS_ROOT}/${current.apiPath}`);
      if (!res.ok) continue;
      const items = (await res.json()) as GithubEntry[];
      if (!Array.isArray(items)) continue;

      for (const item of items) {
        if (item.type === "file" && IMAGE_EXT_RE.test(item.name)) {
          collected.push(item.path);
        } else if (
          item.type === "dir" &&
          current.depth < maxDepth &&
          !/^(node_modules|\.git|android|ios|macos|linux|windows|dist)$/i.test(item.name)
        ) {
          queue.push({ apiPath: item.path, depth: current.depth + 1 });
        }
      }
    } catch {
      // ignore folder scan errors
    }
  }

  return collected;
};

const defaultDescriptionByLocale = (locale: Locale, title: string, isPersonal = false): string => {
  if (isPersonal) {
    if (locale === "en") return `Personal repository "${title}" synced directly from GitHub.`;
    if (locale === "de") return `Persönliches Repository „${title}“, direkt von GitHub synchronisiert.`;
    return `Repositório pessoal "${title}" sincronizado diretamente do GitHub.`;
  }
  if (locale === "en") return `New coursework project "${title}" automatically synced from the ADS GitHub repository.`;
  if (locale === "de") return `Neues Studienprojekt „${title}“, automatisch aus dem ADS-GitHub-Repository synchronisiert.`;
  return `Novo projeto "${title}" sincronizado automaticamente a partir do repositório ADS no GitHub.`;
};

const defaultSubtitleByLocale = (locale: Locale, isPersonal = false): string => {
  if (isPersonal) {
    if (locale === "en") return "Personal project synced directly from GitHub";
    if (locale === "de") return "Persönliches Projekt direkt von GitHub synchronisiert";
    return "Projeto pessoal sincronizado diretamente do GitHub";
  }
  if (locale === "en") return "Synced directly from GitHub ADS repository";
  if (locale === "de") return "Direkt aus dem GitHub-ADS-Repository synchronisiert";
  return "Sincronizado diretamente do repositório ADS no GitHub";
};

const buildDynamicAdsEntry = async (
  slug: string,
  locale: Locale,
  folderFilePaths: string[],
): Promise<SyncedDynamicEntry> => {
  const sourceUrl = `https://github.com/${GITHUB_OWNER}/${GITHUB_ADS_REPO}/tree/${GITHUB_BRANCH}/${encodeURIComponent(slug)}`;
  const live = getProjectLiveUrl(slug);

  let filePaths = folderFilePaths;
  if (filePaths.length === 0) {
    filePaths = await collectImagesRecursivelyViaContents(slug, 2);
  }

  const folderBlobSet = new Set(filePaths);
  const readmePath =
    filePaths.find((p) => p.toLowerCase() === `${slug.toLowerCase()}/readme.md`) ?? `${slug}/README.md`;

  let readmeInfo: ParsedReadme = { imagePaths: [] };
  try {
    const mdRes = await fetch(`${GITHUB_ADS_RAW_BASE}/${readmePath}`);
    if (mdRes.ok) {
      readmeInfo = parseReadme(await mdRes.text());
    }
  } catch {
    // ignore readme fetch errors
  }

  const validReadmeUrls: string[] = [];
  const readmeBlobPaths = new Set<string>();

  for (const refPath of readmeInfo.imagePaths) {
    if (ICON_NAME_RE.test(refPath)) continue;
    const normalized = normalizeRepoRelativePath(slug, refPath);
    if (!normalized) continue;
    if (/^https?:\/\//i.test(normalized)) {
      validReadmeUrls.push(normalized);
    } else if (folderBlobSet.size === 0 || folderBlobSet.has(normalized)) {
      readmeBlobPaths.add(normalized);
    }
  }

  const imagePaths = filePaths.filter((p) => IMAGE_EXT_RE.test(p));
  imagePaths.sort((a, b) => scoreImageCandidate(b, readmeBlobPaths) - scoreImageCandidate(a, readmeBlobPaths));

  const resolvedImageUrls = [
    ...imagePaths.map((p) => `${GITHUB_ADS_RAW_BASE}/${p}`),
    ...validReadmeUrls,
  ];

  const tags = detectTagsFromFiles(filePaths);
  const title = readmeInfo.heading || formatSlugTitle(slug);
  const shortDesc = readmeInfo.summary || defaultSubtitleByLocale(locale, false);
  const fullDesc = readmeInfo.summary || defaultDescriptionByLocale(locale, title, false);
  const thumbnail = resolvedImageUrls[0] || createFallbackThumbnail(title, tags, "ADS • GITHUB");

  const preview: ProjectPreview = {
    title,
    slug,
    thumbnail,
    description: shortDesc,
    tags,
    category: "ADS • GitHub Sync",
    live,
    source: sourceUrl,
  };

  const content: ProjectContent = {
    title,
    theme: "dark",
    tags,
    live,
    source: sourceUrl,
    description: `${fullDesc}<br/><br/>${defaultSubtitleByLocale(locale, false)}.`,
    components: (resolvedImageUrls.length ? resolvedImageUrls.slice(0, 6) : [thumbnail]).map((src, idx) => ({
      type: "media" as const,
      props: {
        type: "image" as const,
        src,
        alt: `${title} (${idx + 1})`,
        caption: title,
      },
    })),
  };

  return { preview, content };
};

const fetchAdsRepoTreeMap = async (): Promise<Map<string, string[]> | null> => {
  try {
    const res = await fetch(GITHUB_ADS_TREE_URL);
    if (res.ok) {
      const json = (await res.json()) as { tree?: GitTreeItem[] };
      if (Array.isArray(json.tree)) {
        const folderMap = new Map<string, string[]>();
        for (const item of json.tree) {
          if (item.type !== "blob") continue;
          const slashIdx = item.path.indexOf("/");
          if (slashIdx <= 0) continue;
          const topDir = item.path.slice(0, slashIdx);
          if (IGNORED_ADS_DIRS.has(topDir)) continue;
          const list = folderMap.get(topDir) ?? [];
          list.push(item.path);
          folderMap.set(topDir, list);
        }
        return folderMap;
      }
    }
  } catch {
    // fallback to contents root below
  }

  try {
    const res = await fetch(GITHUB_API_ADS_ROOT);
    if (!res.ok) return null;
    const rootItems = (await res.json()) as GithubEntry[];
    if (!Array.isArray(rootItems)) return null;
    const folderMap = new Map<string, string[]>();
    for (const item of rootItems) {
      if (item.type === "dir" && !IGNORED_ADS_DIRS.has(item.name)) {
        folderMap.set(item.name, []);
      }
    }
    return folderMap;
  } catch {
    return null;
  }
};

const readAdsStorageCache = (locale: Locale): CachePayload | null => {
  if (adsMemoryCache[locale]) return adsMemoryCache[locale]!;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(`${ADS_CACHE_PREFIX}${locale}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachePayload;
    adsMemoryCache[locale] = parsed;
    return parsed;
  } catch {
    return null;
  }
};

const writeAdsStorageCache = (locale: Locale, payload: CachePayload) => {
  adsMemoryCache[locale] = payload;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(`${ADS_CACHE_PREFIX}${locale}`, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
};

export const syncProjectsWithGithub = async (
  basePreviews: ProjectPreview[],
  locale: Locale,
  force = false,
): Promise<ProjectPreview[]> => {
  // Featured projects are curated in previews/en.ts; there is no course-folder repo to merge from.
  if (basePreviews.length) {
    void locale;
    void force;
    return basePreviews;
  }
  const knownSlugs = new Set(basePreviews.map((p) => p.slug));
  const normalizedBase = basePreviews.map((p) => ({
    ...p,
    live: getProjectLiveUrl(p.slug, p.live),
  }));

  const cached = readAdsStorageCache(locale);
  const now = Date.now();

  if (!force && cached && now - cached.timestamp < CACHE_TTL_MS) {
    githubLastSyncedAt.value = cached.timestamp;
    const dynamicList = Object.values(cached.entries)
      .filter((entry) => !knownSlugs.has(entry.preview.slug))
      .map((entry) => ({
        ...entry.preview,
        live: getProjectLiveUrl(entry.preview.slug, entry.preview.live),
      }));
    return [...dynamicList, ...normalizedBase];
  }

  githubSyncLoading.value = true;
  try {
    const treeMap = await fetchAdsRepoTreeMap();
    if (!treeMap) {
      if (cached) {
        const dynamicList = Object.values(cached.entries)
          .filter((entry) => !knownSlugs.has(entry.preview.slug))
          .map((entry) => ({
            ...entry.preview,
            live: getProjectLiveUrl(entry.preview.slug, entry.preview.live),
          }));
        return [...dynamicList, ...normalizedBase];
      }
      return normalizedBase;
    }

    const newDirs = Array.from(treeMap.keys()).filter((slug) => !knownSlugs.has(slug));
    const dynamicEntries: Record<string, SyncedDynamicEntry> = {};

    const inspected = await Promise.all(
      newDirs.map(async (slug) => ({
        slug,
        entry: await buildDynamicAdsEntry(slug, locale, treeMap.get(slug) ?? []),
      })),
    );

    for (const item of inspected) {
      dynamicEntries[item.slug] = item.entry;
    }

    const payload: CachePayload = { timestamp: now, entries: dynamicEntries };
    writeAdsStorageCache(locale, payload);
    githubLastSyncedAt.value = now;

    const dynamicList = Object.values(dynamicEntries).map((entry) => entry.preview);
    return [...dynamicList, ...normalizedBase];
  } catch {
    if (cached) {
      const dynamicList = Object.values(cached.entries)
        .filter((entry) => !knownSlugs.has(entry.preview.slug))
        .map((entry) => ({
          ...entry.preview,
          live: getProjectLiveUrl(entry.preview.slug, entry.preview.live),
        }));
      return [...dynamicList, ...normalizedBase];
    }
    return normalizedBase;
  } finally {
    githubSyncLoading.value = false;
  }
};

// ============================================================================
// PERSONAL GITHUB REPOSITORIES SYNC (Projetos - Pessoais)
// ============================================================================

const readPersonalStorageCache = (locale: Locale): PersonalCachePayload | null => {
  if (personalMemoryCache[locale]) return personalMemoryCache[locale]!;
  if (typeof window === "undefined") return null;
  try {
    const raw =
      window.localStorage.getItem(`${PERSONAL_CACHE_PREFIX}${locale}`) ||
      window.sessionStorage.getItem(`${PERSONAL_CACHE_PREFIX}${locale}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersonalCachePayload;
    personalMemoryCache[locale] = parsed;
    return parsed;
  } catch {
    return null;
  }
};

const writePersonalStorageCache = (locale: Locale, payload: PersonalCachePayload) => {
  personalMemoryCache[locale] = payload;
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(payload);
  try {
    window.localStorage.setItem(`${PERSONAL_CACHE_PREFIX}${locale}`, serialized);
  } catch {
    // ignore localStorage quota errors
  }
  try {
    window.sessionStorage.setItem(`${PERSONAL_CACHE_PREFIX}${locale}`, serialized);
  } catch {
    // ignore sessionStorage quota errors
  }
};

const fetchPersonalRepoTree = async (repoName: string, branch: string): Promise<string[]> => {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${GITHUB_OWNER}/${encodeURIComponent(repoName)}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    );
    if (!res.ok) return [];
    const json = (await res.json()) as { tree?: GitTreeItem[] };
    if (!Array.isArray(json.tree)) return [];
    return json.tree.filter((item) => item.type === "blob").map((item) => item.path);
  } catch {
    return [];
  }
};

const buildPersonalRepoEntry = async (
  repo: GithubUserRepo,
  locale: Locale,
  allowTreeFetch: boolean,
): Promise<SyncedDynamicEntry> => {
  const branch = repo.default_branch || GITHUB_BRANCH;
  const slug = `${PERSONAL_SLUG_PREFIX}${repo.name}`;
  const rawBase = `https://raw.githubusercontent.com/${GITHUB_OWNER}/${encodeURIComponent(repo.name)}/${encodeURIComponent(branch)}`;
  const openGraphCover = `https://opengraph.githubassets.com/1/${GITHUB_OWNER}/${encodeURIComponent(repo.name)}`;

  const trimmedHomepage = repo.homepage?.trim();
  const validHomepage = trimmedHomepage && /^https?:\/\//i.test(trimmedHomepage) ? trimmedHomepage : undefined;
  const pagesUrl = repo.has_pages
    ? `https://${GITHUB_OWNER.toLowerCase()}.github.io/${encodeURIComponent(repo.name)}/`
    : undefined;
  const live = validHomepage || pagesUrl || repo.html_url;

  const [readmeResult, filePaths] = await Promise.all([
    (async (): Promise<ParsedReadme> => {
      try {
        const res = await fetch(`${rawBase}/README.md`);
        if (res.ok) return parseReadme(await res.text());
      } catch {
        // ignore missing README
      }
      return { imagePaths: [] };
    })(),
    allowTreeFetch ? fetchPersonalRepoTree(repo.name, branch) : Promise.resolve([]),
  ]);

  const blobSet = new Set(filePaths);
  const validReadmeUrls: string[] = [];
  const readmeBlobPaths = new Set<string>();

  for (const refPath of readmeResult.imagePaths) {
    if (ICON_NAME_RE.test(refPath)) continue;
    const normalized = normalizeRepoRelativePath("", refPath);
    if (!normalized) continue;
    if (/^https?:\/\//i.test(normalized)) {
      validReadmeUrls.push(normalized);
    } else if (blobSet.size === 0 || blobSet.has(normalized)) {
      readmeBlobPaths.add(normalized);
    }
  }

  const nonIconImagePaths = filePaths
    .filter((p) => IMAGE_EXT_RE.test(p))
    .filter((p) => !ICON_NAME_RE.test(p) && !/\/(android|ios|linux|macos|windows|node_modules)\//i.test(p));

  nonIconImagePaths.sort(
    (a, b) => scoreImageCandidate(b, readmeBlobPaths) - scoreImageCandidate(a, readmeBlobPaths),
  );

  // Only promote an internal repo image as primary cover if it looks like a real banner/og/screenshot/readme image
  const rankedRepoImageUrls = nonIconImagePaths
    .filter((p) => scoreImageCandidate(p, readmeBlobPaths) > 0)
    .map((p) => `${rawBase}/${p}`);

  const candidateCovers = [...rankedRepoImageUrls, ...validReadmeUrls];
  const thumbnail = candidateCovers[0] || openGraphCover;

  const tags = detectTagsFromFiles(filePaths, repo.language, repo.topics ?? []);
  const cleanTitle = formatSlugTitle(repo.name);
  const title = cleanTitle;

  const repoDesc = repo.description?.trim();
  const shortDesc =
    repoDesc || readmeResult.summary || defaultSubtitleByLocale(locale, true);
  const fullDesc =
    repoDesc && readmeResult.summary && repoDesc !== readmeResult.summary
      ? `${repoDesc}<br/><br/>${readmeResult.summary}`
      : repoDesc || readmeResult.summary || defaultDescriptionByLocale(locale, title, true);

  const categoryParts = ["GitHub"];
  if (repo.language) categoryParts.push(repo.language);
  else categoryParts.push("Personal");
  if (repo.has_pages || validHomepage) categoryParts.push("Live");

  const preview: ProjectPreview = {
    title,
    slug,
    thumbnail,
    description: shortDesc,
    tags,
    category: categoryParts.join(" • "),
    live,
    source: repo.html_url,
  };

  const gallerySources = candidateCovers.length
    ? Array.from(new Set([...candidateCovers.slice(0, 5), openGraphCover]))
    : [openGraphCover];

  const content: ProjectContent = {
    title,
    theme: "dark",
    tags,
    live,
    source: repo.html_url,
    description: fullDesc,
    components: gallerySources.map((src, idx) => ({
      type: "media" as const,
      props: {
        type: "image" as const,
        src,
        alt: `${title} (${idx + 1})`,
        caption: title,
      },
    })),
  };

  return { preview, content };
};

export const syncPersonalProjectsWithGithub = async (
  locale: Locale,
  force = false,
): Promise<ProjectPreview[]> => {
  const cached = readPersonalStorageCache(locale);
  const now = Date.now();

  if (!force && cached && now - cached.timestamp < PERSONAL_CACHE_TTL_MS && cached.order.length > 0) {
    githubLastSyncedAt.value = cached.timestamp;
    return cached.order
      .map((slug) => cached.entries[slug]?.preview)
      .filter((p): p is ProjectPreview => Boolean(p));
  }

  githubSyncLoading.value = true;
  try {
    const res = await fetch(GITHUB_USER_REPOS_URL);
    if (!res.ok) {
      if (cached?.order.length) {
        return cached.order
          .map((slug) => cached.entries[slug]?.preview)
          .filter((p): p is ProjectPreview => Boolean(p));
      }
      return [];
    }

    const repos = (await res.json()) as GithubUserRepo[];
    if (!Array.isArray(repos)) return [];

    const filteredRepos = repos.filter(
      (repo) => !repo.archived && !IGNORED_PERSONAL_REPOS.has(repo.name.toLowerCase()),
    );

    const inspected = await Promise.all(
      filteredRepos.map((repo, idx) => buildPersonalRepoEntry(repo, locale, idx < 24)),
    );

    const entries: Record<string, SyncedDynamicEntry> = {};
    const order: string[] = [];

    for (const item of inspected) {
      entries[item.preview.slug] = item;
      order.push(item.preview.slug);
    }

    const payload: PersonalCachePayload = {
      timestamp: now,
      order,
      entries,
    };
    writePersonalStorageCache(locale, payload);
    githubLastSyncedAt.value = now;

    return inspected.map((item) => item.preview);
  } catch {
    if (cached?.order.length) {
      return cached.order
        .map((slug) => cached.entries[slug]?.preview)
        .filter((p): p is ProjectPreview => Boolean(p));
    }
    return [];
  } finally {
    githubSyncLoading.value = false;
  }
};

export const fetchDynamicProjectContent = async (slug: string, locale: Locale): Promise<ProjectContent | null> => {
  if (isPersonalProjectSlug(slug)) {
    const personalCached = readPersonalStorageCache(locale);
    if (personalCached?.entries[slug]) {
      return personalCached.entries[slug]!.content;
    }

    const repoName = getRepoNameFromSlug(slug);
    try {
      const res = await fetch(
        `https://api.github.com/repos/${GITHUB_OWNER}/${encodeURIComponent(repoName)}`,
      );
      if (!res.ok) return null;
      const repo = (await res.json()) as GithubUserRepo;
      const built = await buildPersonalRepoEntry(repo, locale, true);

      const nextPayload: PersonalCachePayload = {
        timestamp: personalCached?.timestamp ?? Date.now(),
        order: personalCached?.order.includes(slug)
          ? personalCached.order
          : [slug, ...(personalCached?.order ?? [])],
        entries: {
          ...(personalCached?.entries ?? {}),
          [slug]: built,
        },
      };
      writePersonalStorageCache(locale, nextPayload);
      return built.content;
    } catch {
      return null;
    }
  }

  const cached = readAdsStorageCache(locale);
  if (cached?.entries[slug]) {
    return {
      ...cached.entries[slug]!.content,
      live: getProjectLiveUrl(slug, cached.entries[slug]!.content.live),
    };
  }

  try {
    const treeMap = await fetchAdsRepoTreeMap();
    const folderFiles = treeMap?.get(slug) ?? [];
    const inspected = await buildDynamicAdsEntry(slug, locale, folderFiles);
    const nextCache: CachePayload = {
      timestamp: cached?.timestamp ?? Date.now(),
      entries: {
        ...(cached?.entries ?? {}),
        [slug]: inspected,
      },
    };
    writeAdsStorageCache(locale, nextCache);
    return inspected.content;
  } catch {
    return null;
  }
};
