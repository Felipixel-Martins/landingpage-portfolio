import { ref } from "vue";
import type { Locale } from "../../i18n/types";
import type { TagVariant } from "../../components/tagVariants";
import type { ProjectContent, ProjectPreview } from "../types";

const GITHUB_OWNER = "Felipixel-Martins";
const GITHUB_REPO = "ads-responsive-web-development";
const GITHUB_API_ROOT = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents`;
const GITHUB_PAGES_BASE = `https://${GITHUB_OWNER.toLowerCase()}.github.io/${GITHUB_REPO}`;

const CACHE_TTL_MS = 5 * 60 * 1000;
const IGNORED_DIRS = new Set([".git", ".github", "node_modules", "assets", "images", "img", "dist"]);
const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|svg)$/i;

interface GithubEntry {
  name: string;
  path: string;
  type: "file" | "dir";
  download_url: string | null;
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

const detectTagsFromFiles = (fileNames: string[]): TagVariant[] => {
  const tags = new Set<TagVariant>();
  for (const raw of fileNames) {
    const name = raw.toLowerCase();
    if (name.endsWith(".html") || name.endsWith(".htm")) tags.add("html");
    if (name.endsWith(".css") || name.endsWith(".scss")) tags.add("css");
    if (name.endsWith(".js") || name.endsWith(".mjs")) tags.add("javascript");
    if (name.endsWith(".ts") || name.endsWith(".tsx")) tags.add("typescript");
    if (name.endsWith(".jsx") || name.endsWith(".tsx")) tags.add("react");
    if (name.endsWith(".php")) tags.add("php");
    if (name.endsWith(".sql")) tags.add("mysql");
    if (name.includes("bootstrap")) tags.add("bootstrap");
  }
  if (!tags.size) {
    tags.add("html");
    tags.add("css");
  }
  return Array.from(tags);
};

const parseReadme = (raw: string): { heading?: string; summary?: string } => {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  let heading: string | undefined;
  const bodyLines: string[] = [];

  for (const line of lines) {
    if (!heading && line.startsWith("#")) {
      heading = line.replace(/^#+\s*/, "").trim();
      continue;
    }
    if (!line.startsWith("#") && !line.startsWith("!") && !line.startsWith("```")) {
      const cleaned = line.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").trim();
      if (cleaned.length > 12) bodyLines.push(cleaned);
    }
    if (bodyLines.length >= 2) break;
  }

  return {
    heading,
    summary: bodyLines.join(" ").slice(0, 260) || undefined,
  };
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

const inspectGithubProjectFolder = async (slug: string, locale: Locale): Promise<SyncedDynamicEntry> => {
  const folderUrl = `${GITHUB_API_ROOT}/${encodeURIComponent(slug)}`;
  const sourceUrl = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/tree/main/${encodeURIComponent(slug)}`;

  let entries: GithubEntry[] = [];
  try {
    const res = await fetch(folderUrl);
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json)) entries = json;
    }
  } catch {
    // fallback gracefully below
  }

  const fileNames = entries.filter((e) => e.type === "file").map((e) => e.name);
  const hasIndexHtml = fileNames.some((n) => n.toLowerCase() === "index.html");

  const imageUrls: string[] = entries
    .filter((e) => e.type === "file" && IMAGE_EXT_RE.test(e.name) && e.download_url)
    .map((e) => e.download_url as string);

  // Also check common image subfolders (img, images, assets, screenshots) if no root images found
  if (imageUrls.length === 0) {
    const imgDir = entries.find(
      (e) => e.type === "dir" && /^(img|images|assets|screenshots|prints?)$/i.test(e.name),
    );
    if (imgDir) {
      try {
        const subRes = await fetch(`${GITHUB_API_ROOT}/${encodeURIComponent(slug)}/${encodeURIComponent(imgDir.name)}`);
        if (subRes.ok) {
          const subJson = await subRes.json();
          if (Array.isArray(subJson)) {
            for (const subItem of subJson as GithubEntry[]) {
              if (subItem.type === "file" && IMAGE_EXT_RE.test(subItem.name) && subItem.download_url) {
                imageUrls.push(subItem.download_url);
              }
            }
          }
        }
      } catch {
        // ignore nested image errors
      }
    }
  }

  let readmeInfo: { heading?: string; summary?: string } = {};
  const readmeEntry = entries.find((e) => e.type === "file" && /^readme\.md$/i.test(e.name) && e.download_url);
  if (readmeEntry?.download_url) {
    try {
      const mdRes = await fetch(readmeEntry.download_url);
      if (mdRes.ok) {
        readmeInfo = parseReadme(await mdRes.text());
      }
    } catch {
      // ignore readme errors
    }
  }

  const tags = detectTagsFromFiles(fileNames);
  const title = readmeInfo.heading || formatSlugTitle(slug);
  const shortDesc = readmeInfo.summary || defaultSubtitleByLocale(locale);
  const fullDesc = readmeInfo.summary || defaultDescriptionByLocale(locale, title);
  const thumbnail = imageUrls[0] || createFallbackThumbnail(title, tags);
  const live = hasIndexHtml ? `${GITHUB_PAGES_BASE}/${slug}/` : undefined;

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
    components: (imageUrls.length ? imageUrls.slice(0, 6) : [thumbnail]).map((src, idx) => ({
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

const readStorageCache = (locale: Locale): CachePayload | null => {
  if (memoryCache[locale]) return memoryCache[locale]!;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(`ads_github_sync_v1_${locale}`);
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
    window.sessionStorage.setItem(`ads_github_sync_v1_${locale}`, JSON.stringify(payload));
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
  const cached = readStorageCache(locale);
  const now = Date.now();

  if (!force && cached && now - cached.timestamp < CACHE_TTL_MS) {
    githubLastSyncedAt.value = cached.timestamp;
    const dynamicList = Object.values(cached.entries).map((entry) => entry.preview);
    return [...dynamicList, ...basePreviews];
  }

  githubSyncLoading.value = true;
  try {
    const res = await fetch(GITHUB_API_ROOT);
    if (!res.ok) {
      if (cached) {
        const dynamicList = Object.values(cached.entries).map((entry) => entry.preview);
        return [...dynamicList, ...basePreviews];
      }
      return basePreviews;
    }

    const rootItems = (await res.json()) as GithubEntry[];
    if (!Array.isArray(rootItems)) return basePreviews;

    const newDirs = rootItems
      .filter((item) => item.type === "dir" && !IGNORED_DIRS.has(item.name) && !knownSlugs.has(item.name))
      .map((item) => item.name);

    const dynamicEntries: Record<string, SyncedDynamicEntry> = {};

    const inspected = await Promise.all(
      newDirs.map(async (slug) => ({
        slug,
        entry: await inspectGithubProjectFolder(slug, locale),
      })),
    );

    for (const item of inspected) {
      dynamicEntries[item.slug] = item.entry;
    }

    const payload: CachePayload = { timestamp: now, entries: dynamicEntries };
    writeStorageCache(locale, payload);
    githubLastSyncedAt.value = now;

    const dynamicList = Object.values(dynamicEntries).map((entry) => entry.preview);
    return [...dynamicList, ...basePreviews];
  } catch {
    if (cached) {
      const dynamicList = Object.values(cached.entries).map((entry) => entry.preview);
      return [...dynamicList, ...basePreviews];
    }
    return basePreviews;
  } finally {
    githubSyncLoading.value = false;
  }
};

export const fetchDynamicProjectContent = async (slug: string, locale: Locale): Promise<ProjectContent | null> => {
  const cached = readStorageCache(locale);
  if (cached?.entries[slug]) {
    return cached.entries[slug]!.content;
  }

  try {
    const inspected = await inspectGithubProjectFolder(slug, locale);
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
