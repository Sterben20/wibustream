/* eslint-disable @typescript-eslint/no-explicit-any */
export const BASE_URL = 'https://www.sankavollerei.web.id/anime';

export type Provider = 'otakudesu' | 'samehadaku' | 'donghua';

export interface AnimeBasic {
  title: string;
  slug: string;
  poster: string;
  status: string;
  type: string;
  episode?: string;
  score?: string;
}

export interface HomeData {
  ongoing: AnimeBasic[];
  complete: AnimeBasic[];
}

export interface ScheduleData {
  hari: string;
  animeList: AnimeBasic[];
}

export interface AnimeDetail {
  title: string;
  poster: string;
  status: string;
  type: string;
  score: string;
  studio: string;
  released: string;
  duration: string;
  genres: { name: string; slug: string }[];
  synopsis: string;
  episodes: { title: string; slug: string; date: string }[];
}

export interface PaginatedAnime {
  page: number;
  maxPage: number;
  animeList: AnimeBasic[];
}

export interface Genre {
  name: string;
  slug: string;
}

export interface EpisodeDetail {
  title: string;
  animeSlug: string;
  poster: string;
  servers: { serverId: string; quality: string; url?: string }[];
  prevEpisode?: string | null;
  nextEpisode?: string | null;
  videoUrl?: string;
  episodes?: { title: string; slug: string; date: string }[];
  episode?: string;
}

const globalCache = new Map<string, { data: any, timestamp: number }>();
const CACHE_TTL = 60 * 5 * 1000; // 5 minutes

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

async function fetchApi(endpoint: string, options?: RequestInit, retries = 2): Promise<any> {
  const url = `${BASE_URL}${endpoint}`;
  
  // Check memory cache first to protect against rate limits (especially in dev)
  const cached = globalCache.get(url);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  
  let lastError = null;
  let lastResponse = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        ...options,
        next: { revalidate: 60 * 5, ...options?.next },
      });
      lastResponse = res;
      
      if (!res.ok) {
        const statusMsg = `${res.status} ${res.statusText}`;
        console.warn(`API Error [${url}] (Attempt ${attempt + 1}): ${statusMsg}`);
        
        // If it's a 404, don't retry, it just doesn't exist
        if (res.status === 404) {
           return {};
        }

        // For 429 or 5xx, we might want to retry
        if (attempt < retries && (res.status === 429 || res.status >= 500)) {
           await delay(1000 * (attempt + 1)); // Exponential-ish backoff
           continue;
        }

        if (cached) return cached.data; // Always try stale cache first
        if (res.status === 429 || res.status >= 500) {
          return {}; // Return empty object to prevent crashing for rate limits and server errors
        }
        throw new Error(`Failed to fetch ${url}: ${statusMsg}`);
      }
      
      const json = await res.json();
      if (json.data && json.pagination) {
        json.data.pagination = json.pagination;
      }
      
      const finalData = json.data || json;
      globalCache.set(url, { data: finalData, timestamp: Date.now() });
      
      return finalData;
    } catch (error: any) {
      console.error(`API Fetch Error [${endpoint}] (Attempt ${attempt + 1}):`, error.message);
      lastError = error;
      if (attempt < retries) {
         await delay(1000 * (attempt + 1));
         continue;
      }
    }
  }

  // If we exhaust all retries
  if (cached) return cached.data; // Fallback to stale cache
  if (lastResponse && (lastResponse.status === 429 || lastResponse.status >= 500)) {
     return {};
  }
  if (lastError && lastError.message.includes('429')) return {}; // Rate limit fallback
  throw lastError || new Error(`Failed to fetch ${url}`);
}

const mapAnimeBasic = (item: any): AnimeBasic => ({
  title: item.title || '',
  slug: item.animeId || item.slug || '',
  poster: item.poster || '',
  status: item.status || '',
  type: item.type || '',
  episode: item.episodes?.toString() || item.episode?.toString() || item.current_episode?.toString() || '',
  score: item.score?.toString() || item.score?.value?.toString() || '',
});

export const getApi = (provider: Provider) => {
  const getPrefix = () => {
    if (provider === 'samehadaku') return '/samehadaku';
    if (provider === 'donghua') return '/donghua';
    return '';
  };
  const prefix = getPrefix();

  return {
    getHome: async (): Promise<HomeData> => {
      const data = await fetchApi(`${prefix}/home`);
      let ongoing: AnimeBasic[] = [];
      let complete: AnimeBasic[] = [];

      if (provider === 'otakudesu') {
        ongoing = Array.isArray(data?.ongoing?.animeList) ? data.ongoing.animeList.map(mapAnimeBasic) : (Array.isArray(data?.ongoing) ? data.ongoing.map(mapAnimeBasic) : []);
        complete = Array.isArray(data?.completed?.animeList) ? data.completed.animeList.map(mapAnimeBasic) : [];
      } else if (provider === 'samehadaku') {
        ongoing = Array.isArray(data?.recent?.animeList) ? data.recent.animeList.map(mapAnimeBasic) : [];
        complete = Array.isArray(data?.batch?.animeList) ? data.batch.animeList.map(mapAnimeBasic) : [];
      } else if (provider === 'donghua') {
        ongoing = Array.isArray(data?.ongoing_donghua) ? data.ongoing_donghua.map(mapAnimeBasic) : (Array.isArray(data?.latest_release) ? data.latest_release.map(mapAnimeBasic) : []);
        complete = Array.isArray(data?.completed_donghua) ? data.completed_donghua.map(mapAnimeBasic) : [];
      }

      return { ongoing, complete };
    },
    
    getSchedule: async (): Promise<ScheduleData[]> => {
      const data = await fetchApi(`${prefix}/schedule`);
      const list = data?.days || data?.schedule || data;
      if (!Array.isArray(list)) return [];
      return list.map((item: any) => ({
        hari: item.day || item.hari || '',
        animeList: Array.isArray(item.anime_list) ? item.anime_list.map(mapAnimeBasic) : 
                   (Array.isArray(item.animeList) ? item.animeList.map(mapAnimeBasic) : 
                   (Array.isArray(item.donghua_list) ? item.donghua_list.map(mapAnimeBasic) : [])),
      }));
    },
    
    getAnimeDetail: async (slug: string): Promise<AnimeDetail> => {
      const cleanSlug = slug.replace(/\s+/g, '-');
      const endpoint = provider === 'donghua' ? `${prefix}/detail/${cleanSlug}` : `${prefix}/anime/${cleanSlug}`;
      const data = await fetchApi(endpoint);
      return {
        title: data?.title || '',
        poster: data?.poster || '',
        status: data?.status || '',
        type: data?.type || '',
        score: data?.score?.value || data?.score || '',
        studio: data?.studio || data?.studios || '',
        released: data?.released || data?.aired || '',
        duration: data?.duration || '',
        genres: Array.isArray(data?.genreList) ? data.genreList.map((g: any) => ({ name: g.title || g.name, slug: g.genreId || g.slug })) : [],
        synopsis: typeof data?.synopsis === 'string' ? data.synopsis : (Array.isArray(data?.synopsis?.paragraphs) ? data.synopsis.paragraphs.join('\n') : ''),
        episodes: Array.isArray(data?.episodeList) ? data.episodeList.map((e: any) => ({
          title: e.episode || e.title,
          slug: e.episodeId || e.slug,
          date: e.date || ''
        })) : []
      };
    },
    
    getCompleteAnime: async (page: number = 1): Promise<PaginatedAnime> => {
      const endpoint = provider === 'otakudesu' ? `/complete-anime?page=${page}` : `${prefix}/completed?page=${page}`;
      const data = await fetchApi(endpoint);
      
      let list = data?.animeList || data?.donghuaList || data?.completed_donghua || data?.completed || [];
      if (!Array.isArray(list)) list = [];
      
      return {
        page: data?.pagination?.currentPage || page,
        maxPage: data?.pagination?.totalPages || 1,
        animeList: list.map(mapAnimeBasic),
      };
    },
    
    getOngoingAnime: async (page: number = 1): Promise<PaginatedAnime> => {
      const endpoint = provider === 'otakudesu' ? `/ongoing-anime?page=${page}` : `${prefix}/ongoing?page=${page}`;
      const data = await fetchApi(endpoint);
      
      let list = data?.animeList || data?.donghuaList || data?.ongoing_donghua || data?.ongoing || [];
      if (!Array.isArray(list)) list = [];
      
      return {
        page: data?.pagination?.currentPage || page,
        maxPage: data?.pagination?.totalPages || 1,
        animeList: list.map(mapAnimeBasic),
      };
    },
    
    getGenres: async (): Promise<Genre[]> => {
      const endpoint = provider === 'otakudesu' ? `/genre` : `${prefix}/genres`;
      const data = await fetchApi(endpoint);
      
      const list = Array.isArray(data) ? data : (data?.genreList || []);
      
      return Array.isArray(list) ? list.map((g: any) => ({
        name: g.name || g.title || '',
        slug: g.slug || g.href?.split('/').filter(Boolean).pop() || '',
      })) : [];
    },
    
    getAnimeByGenre: async (slug: string, page: number = 1): Promise<PaginatedAnime> => {
      const endpoint = provider === 'otakudesu' ? `/genre/${slug}?page=${page}` : `${prefix}/genres/${slug}?page=${page}`;
      const data = await fetchApi(endpoint);
      
      const list = Array.isArray(data) ? data : (data?.animeList || data?.donghuaList || []);
      
      return {
        page: data?.pagination?.currentPage || page,
        maxPage: data?.pagination?.totalPages || 1,
        animeList: Array.isArray(list) ? list.map(mapAnimeBasic) : [],
      };
    },
    
    getEpisodeDetail: async (slug: string): Promise<EpisodeDetail> => {
      const cleanSlug = slug.replace(/\s+/g, '-');
      const data = await fetchApi(`${prefix}/episode/${cleanSlug}`);
      return {
        title: data?.title || data?.episode || '',
        animeSlug: data?.animeId || data?.donghua_details?.slug || data?.slug || '',
        poster: data?.poster || '',
        servers: (() => {
          // Otakudesu format: server.qualities[].serverList[]
          if (data?.server && Array.isArray(data.server.qualities)) {
            const allServers: { serverId: string; quality: string; url?: string }[] = [];
            data.server.qualities.forEach((q: any) => {
              if (Array.isArray(q.serverList)) {
                q.serverList.forEach((s: any) => {
                  allServers.push({
                    serverId: s.serverId,
                    quality: `${q.title} - ${s.title}`
                  });
                });
              }
            });
            return allServers;
          }
          // Samehadaku format: servers[]
          if (data?.servers && Array.isArray(data.servers)) {
            return data.servers.map((s: any) => ({
              serverId: s.serverId,
              quality: s.title || s.name || 'Default'
            }));
          }
          // Donghua format: streaming.servers[]
          if (data?.streaming) {
            const allServers: { serverId: string; quality: string; url?: string }[] = [];
            if (Array.isArray(data.streaming.servers)) {
              data.streaming.servers.forEach((s: any) => {
                allServers.push({
                  serverId: '', // Donghua servers have direct URLs, no serverId needed
                  quality: s.name || 'Default',
                  url: s.url || ''
                });
              });
            } else if (data.streaming.main_url) {
              allServers.push({
                serverId: '',
                quality: data.streaming.main_url.name || 'Premium',
                url: data.streaming.main_url.url || ''
              });
            }
            return allServers;
          }
          return [];
        })(),
        prevEpisode: data?.prevEpisode?.episodeId || data?.navigation?.prev_episode?.slug || null,
        nextEpisode: data?.nextEpisode?.episodeId || data?.navigation?.next_episode?.slug || null,
        videoUrl: data?.streaming?.main_url?.url || '',
        episodes: Array.isArray(data?.episodes_list) ? data.episodes_list.map((e: any) => ({
          title: e.episode || e.title || '',
          slug: e.slug || e.episodeId || '',
          date: e.date || ''
        })) : [],
      };
    },
    
    searchAnime: async (keyword: string): Promise<AnimeBasic[]> => {
      const data = await fetchApi(`${prefix}/search/${keyword}`, { cache: 'no-store' });
      const list = data?.animeList || data?.donghuaList || data;
      return Array.isArray(list) ? list.map(mapAnimeBasic) : [];
    },
    
    getServerUrl: async (serverId: string): Promise<{ url: string }> => {
      return fetchApi(`${prefix}/server/${serverId}`, { cache: 'no-store' });
    },
    
    getBatchDownload: async (slug: string): Promise<{ url: string } | null> => {
      if (provider === 'donghua') return null; // Donghua doesn't support batch?
      const cleanSlug = slug.replace(/\s+/g, '-');
      return fetchApi(`${prefix}/batch/${cleanSlug}`); 
    }
  };
};

export const api = getApi('otakudesu'); // Default fallback for untracked usages
