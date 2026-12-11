import { ref } from "vue";
import type { Locale } from "../../i18n/types";
import type { TagVariant } from "../../components/tagVariants";
import type { ProjectContent, ProjectPreview } from "../types";

const GITHUB_OWNER = "Felipixel-Martins";
const GITHUB_REPO = "ads-responsive-web-development";
const GITHUB_BRANCH = "main";
const GITHUB_API_ROOT = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents`;
const GITHUB_TREE_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/git/trees/${GITHUB_BRANCH}?recursive=1`;
const GITHUB_RAW_BASE = `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}`;
export const GITHUB_PAGES_BASE = `https://${GITHUB_OWNER.toLowerCase()}.github.io/${GITHUB_REPO}`;

const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_PREFIX = "ads_github_sync_v2_";
const IGNORED_DIRS = new Set([".git", ".github", "node_modules", "assets", "images", "img", "dist"]);
const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|svg)$/i;
const COVER_NAME_RE = /(preview|capa|cover|banner|tela|screenshot|print|home|thumb)/i;
const ICON_NAME_RE = /(favicon|apple-touch|pwa-|maskable|badge|shields\.io|icon[-_.]?\d)/i;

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

interface SyncedDynamicEntry {
  preview: ProjectPreview;
  content: ProjectContent;
}

interface CachePayload {
  timestamp: number;
  entries: Record<string, SyncedDynamicEntry>;
}

export const githubSyncLoading = ref(false);
export const githubLastSyncedAt = ref<number | null>(null);

const memoryCache: Partial<Record<Locale, CachePayload>> = {};

export const getProjectLiveUrl = (slug: string, explicitLive?: string): string => {
  return explicitLive || `${GITHUB_PAGES_BASE}/${encodeURIComponent(slug)}/`;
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

const createFallbackThumbnail = (title: string, tags: TagVariant[]): string => {
  const safeTitle = escapeXml(title.slice(0, 34));
  const tagText = escapeXml(tags.map((t) => t.toUpperCase()).join("  •  ") || "ADS • GITHUB");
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

const detectTagsFromFiles = (filePaths: string[]): TagVariant[] => {
  const tags = new Set<TagVariant>();
  for (const raw of filePaths) {
    const path = raw.toLowerCase();
    if (path.endsWith(".html") || path.endsWith(".htm")) tags.add("html");
    if (path.endsWith(".css") || path.endsWith(".scss")) tags.add("css");
    if (path.endsWith(".js") || path.endsWith(".mjs")) tags.add("javascript");
    if (path.endsWith(".ts") || path.endsWith(".tsx")) tags.add("typescript");
    if (path.endsWith(".jsx") || path.endsWith(".tsx")) tags.add("react");
    if (path.endsWith(".php")) tags.add("php");
    if (path.endsWith(".sql")) tags.add("mysql");
    if (path.endsWith(".dart") || path.endsWith("pubspec.yaml")) tags.add("flutter");
    if (path.includes("firebase")) tags.add("firebase");
    if (path.includes("tailwind")) tags.add("tailwind");
    if (path.includes("bootstrap")) tags.add("bootstrap");
  }
  if (!tags.size) {
    tags.add("html");
    tags.add("css");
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

const normalizeRepoRelativePath = (slug: string, refPath: string): string | null => {
  if (/^https?:\/\//i.test(refPath)) return refPath;
  const clean = refPath.split(/[?#]/)[0]?.replace(/^\.\//, "").replace(/^\/+/, "");
  if (!clean) return null;
  if (clean.startsWith(`${slug}/`)) return clean;
  return `${slug}/${clean}`;
};

const scoreImageCandidate = (path: string, readmeMatchSet: Set<string>): number => {
  const lower = path.toLowerCase();
  let score = 0;

  if (readmeMatchSet.has(path)) score += 100;
  if (COVER_NAME_RE.test(lower)) score += 50;
  if (/\/(assets\/images|screenshots?|prints?|img|images|assets)\//i.test(lower)) score += 20;
  if (/\.(png|webp|jpe?g)$/i.test(lower)) score += 10;
  if (ICON_NAME_RE.test(lower)) score -= 80;
  if (/\/(android|ios|linux|macos|windows|node_modules)\//i.test(lower)) score -= 60;
  if (lower.endsWith(".svg")) score -= 25;

  return score;
};

const collectImagesRecursivelyViaContents = async (slug: string, maxDepth = 2): Promise<string[]> => {
  const collected: string[] = [];
  const queue: Array<{ apiPath: string; depth: number }> = [{ apiPath: slug, depth: 0 }];

  while (queue.length > 0) {
    const current = queue.shift()!;
    try {
      const res = await fetch(`${GITHUB_API_ROOT}/${current.apiPath}`);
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

const defaultDescriptionByLocale = (locale: Locale, title: string): string => {
  if (locale === "en") return `New coursework project "${title}" automatically synced from the ADS GitHub repository.`;
  if (locale === "de") return `Neues Studienprojekt „${title}“, automatisch aus dem ADS-GitHub-Repository synchronisiert.`;
  return `Novo projeto "${title}" sincronizado automaticamente a partir do repositório ADS no GitHub.`;
};

const defaultSubtitleByLocale = (locale: Locale): string => {
  if (locale === "en") return "Synced directly from GitHub ADS repository";
  if (locale === "de") return "Direkt aus dem GitHub-ADS-Repository synchronisiert";
  return "Sincronizado diretamente do repositório ADS no GitHub";
};

const buildDynamicEntry = async (
  slug: string,
  locale: Locale,
  folderFilePaths: string[],
): Promise<SyncedDynamicEntry> => {
  const sourceUrl = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/tree/${GITHUB_BRANCH}/${encodeURIComponent(slug)}`;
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
    const mdRes = await fetch(`${GITHUB_RAW_BASE}/${readmePath}`);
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
    ...imagePaths.map((p) => `${GITHUB_RAW_BASE}/${p}`),
    ...validReadmeUrls,
  ];

  const tags = detectTagsFromFiles(filePaths);
  const title = readmeInfo.heading || formatSlugTitle(slug);
  const shortDesc = readmeInfo.summary || defaultSubtitleByLocale(locale);
  const fullDesc = readmeInfo.summary || defaultDescriptionByLocale(locale, title);
  const thumbnail = resolvedImageUrls[0] || createFallbackThumbnail(title, tags);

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
    description: `${fullDesc}<br/><br/>${defaultSubtitleByLocale(locale)}.`,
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

const fetchRepoTreeMap = async (): Promise<Map<string, string[]> | null> => {
  try {
    const res = await fetch(GITHUB_TREE_URL);
    if (res.ok) {
      const json = (await res.json()) as { tree?: GitTreeItem[] };
      if (Array.isArray(json.tree)) {
        const folderMap = new Map<string, string[]>();
        for (const item of json.tree) {
          if (item.type !== "blob") continue;
          const slashIdx = item.path.indexOf("/");
          if (slashIdx <= 0) continue;
          const topDir = item.path.slice(0, slashIdx);
          if (IGNORED_DIRS.has(topDir)) continue;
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
    const res = await fetch(GITHUB_API_ROOT);
    if (!res.ok) return null;
    const rootItems = (await res.json()) as GithubEntry[];
    if (!Array.isArray(rootItems)) return null;
    const folderMap = new Map<string, string[]>();
    for (const item of rootItems) {
      if (item.type === "dir" && !IGNORED_DIRS.has(item.name)) {
        folderMap.set(item.name, []);
      }
    }
    return folderMap;
  } catch {
    return null;
  }
};

const readStorageCache = (locale: Locale): CachePayload | null => {
  if (memoryCache[locale]) return memoryCache[locale]!;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(`${CACHE_PREFIX}${locale}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachePayload;
    memoryCache[locale] = parsed;
    return parsed;
  } catch {
    return null;
  }
};

const writeStorageCache = (locale: Locale, payload: CachePayload) => {
  memoryCache[locale] = payload;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(`${CACHE_PREFIX}${locale}`, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
};

export const syncProjectsWithGithub = async (
  basePreviews: ProjectPreview[],
  locale: Locale,
  force = false,
): Promise<ProjectPreview[]> => {
  const knownSlugs = new Set(basePreviews.map((p) => p.slug));
  const normalizedBase = basePreviews.map((p) => ({
    ...p,
    live: getProjectLiveUrl(p.slug, p.live),
  }));

  const cached = readStorageCache(locale);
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
    const treeMap = await fetchRepoTreeMap();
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
        entry: await buildDynamicEntry(slug, locale, treeMap.get(slug) ?? []),
      })),
    );

    for (const item of inspected) {
      dynamicEntries[item.slug] = item.entry;
    }

    const payload: CachePayload = { timestamp: now, entries: dynamicEntries };
    writeStorageCache(locale, payload);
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

export const fetchDynamicProjectContent = async (slug: string, locale: Locale): Promise<ProjectContent | null> => {
  const cached = readStorageCache(locale);
  if (cached?.entries[slug]) {
    return {
      ...cached.entries[slug]!.content,
      live: getProjectLiveUrl(slug, cached.entries[slug]!.content.live),
    };
  }

  try {
    const treeMap = await fetchRepoTreeMap();
    const folderFiles = treeMap?.get(slug) ?? [];
    const inspected = await buildDynamicEntry(slug, locale, folderFiles);
    const nextCache: CachePayload = {
      timestamp: cached?.timestamp ?? Date.now(),
      entries: {
        ...(cached?.entries ?? {}),
        [slug]: inspected,
      },
    };
    writeStorageCache(locale, nextCache);
    return inspected.content;
  } catch {
    return null;
  }
};
