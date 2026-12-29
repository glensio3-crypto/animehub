import type { Anime } from "../types";
import { demoCatalog } from "../data/demoCatalog";

const CACHE_KEY = "anime-hub.catalog.v2";
const LAST_SYNC_KEY = "anime-hub.last-sync.v2";
const ANILIST_ENDPOINT = "https://graphql.anilist.co";

export type SyncResult = {
  catalog: Anime[];
  source: "anilist" | "cache" | "demo";
  syncedAt: string;
};

const ANILIST_QUERY = `
  query AnimeHubCatalog {
    Page(page: 1, perPage: 30) {
      media(type: ANIME, sort: POPULARITY_DESC) {
        id
        title {
          romaji
          english
          native
        }
        description(asHtml: false)
        coverImage {
          large
        }
        seasonYear
        startDate {
          year
        }
        status
        genres
        episodes
      }
    }
  }
`;

type AniListMedia = {
  id: number;
  title: {
    romaji: string | null;
    english: string | null;
    native: string | null;
  };
  description: string | null;
  coverImage: { large: string | null };
  seasonYear: number | null;
  startDate: { year: number | null };
  status: string | null;
  genres: string[];
  episodes: number | null;
};

type AniListResponse = {
  data?: {
    Page?: {
      media?: AniListMedia[];
    };
  };
  errors?: Array<{ message?: string }>;
};

function mapAniListStatus(status: string | null): Anime["status"] {
  return status === "FINISHED" ? "Completed" : "Ongoing";
}

function mapAniListAnime(item: AniListMedia): Anime {
  return {
    id: `anilist-${item.id}`,
    title: item.title.english || item.title.romaji || item.title.native || "Untitled",
    titleNative: item.title.native || undefined,
    synopsis: item.description || "Sinopsis belum tersedia.",
    poster: item.coverImage.large || "",
    year: item.seasonYear || item.startDate.year || 0,
    status: mapAniListStatus(item.status),
    genres: item.genres || [],
    source: "AniList",
    episodeCount: item.episodes ?? undefined,
    // AniList supplies anime metadata, not playable episode URLs.
    episodes: []
  };
}

async function fetchAniListCatalog(): Promise<Anime[]> {
  const response = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({
      query: ANILIST_QUERY,
      variables: {}
    })
  });

  if (!response.ok) {
    throw new Error(`AniList request failed: HTTP ${response.status}`);
  }

  const result = (await response.json()) as AniListResponse;
  if (result.errors?.length) {
    throw new Error(result.errors[0].message || "AniList returned an error.");
  }

  const media = result.data?.Page?.media ?? [];
  if (media.length === 0) {
    throw new Error("AniList returned an empty catalog.");
  }

  return media.map(mapAniListAnime);
}

function readCache(): { catalog: Anime[]; syncedAt: string } | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Anime[];
    if (!Array.isArray(parsed) || parsed.length === 0) return null;

    return {
      catalog: parsed,
      syncedAt: localStorage.getItem(LAST_SYNC_KEY) ?? new Date().toISOString()
    };
  } catch {
    return null;
  }
}

export async function syncCatalog(): Promise<SyncResult> {
  const now = new Date().toISOString();

  try {
    const catalog = await fetchAniListCatalog();
    localStorage.setItem(CACHE_KEY, JSON.stringify(catalog));
    localStorage.setItem(LAST_SYNC_KEY, now);
    return { catalog, source: "anilist", syncedAt: now };
  } catch (error) {
    console.warn("AniList sync failed; trying local cache.", error);

    const cached = readCache();
    if (cached) {
      return {
        catalog: cached.catalog,
        source: "cache",
        syncedAt: cached.syncedAt
      };
    }

    // Demo data keeps the UI usable if the first online request fails.
    return {
      catalog: demoCatalog,
      source: "demo",
      syncedAt: now
    };
  }
}

export function getLastSync(): string | null {
  try {
    return localStorage.getItem(LAST_SYNC_KEY);
  } catch {
    return null;
  }
}
