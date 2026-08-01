/* eslint-disable @typescript-eslint/no-explicit-any */
export const BASE_URL = 'https://www.sankavollerei.web.id/anime';

export type Provider = 'otakudesu' | 'anoboy' | 'samehadaku' | 'donghua';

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
  connections?: { title: string; slug: string }[];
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

async function fetchApi(endpoint: string, options?: RequestInit & { silent?: boolean }, retries = 2): Promise<any> {
  const url = `${BASE_URL}${endpoint}`;
  const isSilent = options?.silent === true;
  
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
        if (!isSilent) {
          console.warn(`API Error [${url}] (Attempt ${attempt + 1}): ${statusMsg}`);
        }
        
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
      if (!isSilent) {
        console.error(`API Fetch Error [${endpoint}] (Attempt ${attempt + 1}):`, error.message);
      }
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
  if (lastError && (lastError.message.includes('429') || lastError.message.includes('JSON') || lastError.message.includes('Unexpected token'))) return {}; // Rate limit or HTML block fallback
  throw lastError || new Error(`Failed to fetch ${url}`);
}

const mapAnimeBasic = (item: any): AnimeBasic => {
  let ep = item.episodes?.toString() || item.episode?.toString() || item.current_episode?.toString() || '';
  if (ep === '??' || ep === '?') ep = 'TBA';
  
  return {
    title: item.title || '',
    slug: item.animeId || item.slug || '',
    poster: item.poster || '',
    status: item.status || '',
    type: item.type || '',
    episode: ep,
    score: item.score?.toString() || item.score?.value?.toString() || '',
  };
};

export const getApi = (provider: Provider) => {
  const getPrefix = () => {
    if (provider === 'samehadaku') return '/samehadaku';
    if (provider === 'donghua') return '/donghua';
    if (provider === 'anoboy') return '/anoboy';
    return '';
  };
  const prefix = getPrefix();

  return {
    getHome: async (): Promise<HomeData> => {
      const data = await fetchApi(`${prefix}/home`);
      let ongoing: AnimeBasic[] = [];
      let complete: AnimeBasic[] = [];

      if (provider === 'anoboy') {
        const completeData = await fetchApi(`${prefix}/list?status=completed`).catch(() => null);
        
        ongoing = Array.isArray(data?.ongoing?.animeList) ? data.ongoing.animeList.map(mapAnimeBasic) : (Array.isArray(data?.anime_list) ? data.anime_list.map(mapAnimeBasic) : []);
        complete = Array.isArray(completeData?.anime_list) ? completeData.anime_list.map(mapAnimeBasic) : [];
      } else if (provider === 'samehadaku') {
        ongoing = Array.isArray(data?.recent?.animeList) ? data.recent.animeList.map(mapAnimeBasic) : [];
        complete = Array.isArray(data?.batch?.animeList) ? data.batch.animeList.map(mapAnimeBasic) : [];
      } else if (provider === 'donghua') {
        ongoing = Array.isArray(data?.ongoing_donghua) ? data.ongoing_donghua.map(mapAnimeBasic) : (Array.isArray(data?.latest_release) ? data.latest_release.map(mapAnimeBasic) : []);
        complete = Array.isArray(data?.completed_donghua) ? data.completed_donghua.map(mapAnimeBasic) : [];
      } else {
        // otakudesu
        ongoing = Array.isArray(data?.ongoing?.animeList) ? data.ongoing.animeList.map(mapAnimeBasic) : [];
        complete = Array.isArray(data?.completed?.animeList) ? data.completed.animeList.map(mapAnimeBasic) : (Array.isArray(data?.complete?.animeList) ? data.complete.animeList.map(mapAnimeBasic) : []);
      }
      
      // Force status Ongoing for ongoing items since API doesn't return it in lists
      ongoing = ongoing.map(a => ({ ...a, status: a.status || 'Ongoing' }));

      return { ongoing, complete };
    },
    
    getSchedule: async (): Promise<ScheduleData[]> => {
      // Anoboy does not have a native schedule endpoint. 
      // We fallback to samehadaku to display the schedule, and route clicks to search.
      const schedulePrefix = provider === 'anoboy' ? '/samehadaku' : prefix;
      const data = await fetchApi(`${schedulePrefix}/schedule`).catch(() => null);
      
      const scheduleList = Array.isArray(data) ? data : (data?.scheduleList || data?.days || data?.data?.days || data?.schedule || []);
      if (!Array.isArray(scheduleList)) return [];

      return scheduleList.map((day: any) => {
        const list = Array.isArray(day.animeList) ? day.animeList : (Array.isArray(day.donghua_list) ? day.donghua_list : (Array.isArray(day.anime_list) ? day.anime_list : []));
        return {
          hari: day.day || day.hari || '',
          animeList: list.map((a: any) => {
            const basic = mapAnimeBasic(a);
            if (provider === 'anoboy') {
              basic.slug = `SEARCH:${basic.title}`;
            }
            return basic;
          })
        };
      });
    },
    
    getAnimeDetail: async (slug: string): Promise<AnimeDetail> => {
      const cleanSlug = slug.replace(/\s+/g, '-');
      const endpoint = provider === 'donghua' ? `${prefix}/detail/${cleanSlug}` : `${prefix}/anime/${cleanSlug}`;
      const data = await fetchApi(endpoint);
      return {
        title: data?.detail?.title || data?.title || '',
        poster: data?.detail?.poster || data?.poster || '',
        status: data?.detail?.info?.status || data?.status || '',
        type: data?.detail?.info?.type || data?.type || '',
        score: data?.detail?.info?.score || data?.score?.value || data?.score || '',
        studio: data?.detail?.info?.studio || data?.studio || data?.studios || '',
        released: data?.detail?.info?.released || data?.released || data?.aired || '',
        duration: data?.duration || '',
        genres: (Array.isArray(data?.detail?.genres) ? data.detail.genres : (Array.isArray(data?.genreList) ? data.genreList : []))
          .map((g: any) => {
            if (typeof g === 'string') return { name: g, slug: g.toLowerCase().replace(/\s+/g, '-') };
            return { name: g.title || g.name || '', slug: g.genreId || g.slug || '' };
          })
          .filter((g: { name: string, slug: string }) => g.name && g.name.trim() !== ''),
        synopsis: typeof data?.detail?.synopsis === 'string' ? data.detail.synopsis : (typeof data?.synopsis === 'string' ? data.synopsis : (Array.isArray(data?.synopsis?.paragraphs) ? data.synopsis.paragraphs.join('\n') : '')),
        connections: Array.isArray(data?.synopsis?.connections) ? data.synopsis.connections.map((c: any) => ({
          title: c.title || '',
          slug: c.animeId || c.slug || ''
        })).filter((c: { title: string, slug: string }) => c.slug !== cleanSlug && c.title !== '') : [],
        episodes: Array.isArray(data?.detail?.episode_list) ? data.detail.episode_list.map((e: any) => ({
          title: e.episode || e.title,
          slug: e.episodeId || e.slug,
          date: e.release_date || e.date || ''
        })) : (Array.isArray(data?.episodeList) ? data.episodeList.map((e: any) => ({
          title: e.episode || e.title,
          slug: e.episodeId || e.slug,
          date: e.date || ''
        })) : [])
      };
    },
    
    getCompleteAnime: async (page: number = 1): Promise<PaginatedAnime> => {
      const endpoint = provider === 'anoboy' ? `${prefix}/list?status=completed` : provider === 'donghua' || provider === 'samehadaku' ? `${prefix}/completed?page=${page}` : `${prefix}/complete-anime?page=${page}`;
      const data = await fetchApi(endpoint);
      
      let list = data?.animeList || data?.anime_list || data?.donghuaList || data?.completed_donghua || data?.completed || [];
      if (!Array.isArray(list)) list = [];
      
      // Anoboy does not have true pagination for completed, we'll slice it if needed or just return all
      if (provider === 'anoboy') {
        const pageSize = 24;
        const start = (page - 1) * pageSize;
        const slicedList = list.slice(start, start + pageSize);
        return {
          page: page,
          maxPage: Math.ceil(list.length / pageSize) || 1,
          animeList: slicedList.map(mapAnimeBasic),
        };
      }
      
      return {
        page: data?.pagination?.currentPage || page,
        maxPage: data?.pagination?.totalPages || data?.pagination?.maxPage || (data?.pagination?.hasNext ? page + 1 : page) || 1,
        animeList: list.map(mapAnimeBasic),
      };
    },
    
    getOngoingAnime: async (page: number = 1): Promise<PaginatedAnime> => {
      const endpoint = provider === 'anoboy' ? `${prefix}/home?page=${page}` : provider === 'donghua' || provider === 'samehadaku' ? `${prefix}/ongoing?page=${page}` : `${prefix}/ongoing-anime?page=${page}`;
      const data = await fetchApi(endpoint);
      
      let list = data?.animeList || data?.anime_list || data?.donghuaList || data?.ongoing_donghua || data?.ongoing || [];
      if (!Array.isArray(list)) list = [];
      
      // Anoboy's API returns 42 items, where the last 22 are static sidebar items (Popular, etc).
      // This causes duplicate items across pages. We slice the first 20 which are the true recent updates.
      if (provider === 'anoboy') {
        list = list.slice(0, 20);
      }
      
      return {
        page: data?.pagination?.currentPage || page,
        maxPage: data?.pagination?.totalPages || data?.pagination?.maxPage || (data?.pagination?.hasNext ? page + 1 : page) || 1,
        animeList: list.map((a: any) => {
          const basic = mapAnimeBasic(a);
          if (!basic.status) basic.status = 'Ongoing';
          return basic;
        }),
      };
    },
    
    getGenres: async (): Promise<Genre[]> => {
      const endpoint = (provider === 'anoboy' || provider === 'otakudesu') ? `/genre` : `${prefix}/genres`;
      const data = await fetchApi(endpoint);
      let list = Array.isArray(data) ? data : (data?.genreList || []);
      
      if (provider === 'otakudesu' && list.length === 0) {
        list = [{"slug":"action","title":"Action"},{"slug":"adventure","title":"Adventure"},{"slug":"comedy","title":"Comedy"},{"slug":"demons","title":"Demons"},{"slug":"drama","title":"Drama"},{"slug":"ecchi","title":"Ecchi"},{"slug":"fantasy","title":"Fantasy"},{"slug":"game","title":"Game"},{"slug":"harem","title":"Harem"},{"slug":"historical","title":"Historical"},{"slug":"horror","title":"Horror"},{"slug":"josei","title":"Josei"},{"slug":"magic","title":"Magic"},{"slug":"martial-arts","title":"Martial Arts"},{"slug":"mecha","title":"Mecha"},{"slug":"military","title":"Military"},{"slug":"music","title":"Music"},{"slug":"mystery","title":"Mystery"},{"slug":"psychological","title":"Psychological"},{"slug":"parody","title":"Parody"},{"slug":"police","title":"Police"},{"slug":"romance","title":"Romance"},{"slug":"samurai","title":"Samurai"},{"slug":"school","title":"School"},{"slug":"sci-fi","title":"Sci-Fi"},{"slug":"seinen","title":"Seinen"},{"slug":"shoujo","title":"Shoujo"},{"slug":"shoujo-ai","title":"Shoujo Ai"},{"slug":"shounen","title":"Shounen"},{"slug":"slice-of-life","title":"Slice of Life"},{"slug":"sports","title":"Sports"},{"slug":"space","title":"Space"},{"slug":"super-power","title":"Super Power"},{"slug":"supernatural","title":"Supernatural"},{"slug":"thriller","title":"Thriller"},{"slug":"vampire","title":"Vampire"}];
      }
      
      return list.map((g: any) => ({
        name: g.title || g.name || '',
        slug: g.genreId || g.slug || g.id || ''
      }));
    },
    
    getAnimeByGenre: async (slug: string, page: number = 1): Promise<PaginatedAnime> => {
      const endpoint = (provider === 'anoboy' || provider === 'otakudesu') ? `/genre/${slug}?page=${page}` : `${prefix}/genres/${slug}?page=${page}`;
      const data = await fetchApi(endpoint);
      
      const list = Array.isArray(data) ? data : (data?.animeList || data?.donghuaList || []);
      
      return {
        page: data?.pagination?.currentPage || page,
        maxPage: data?.pagination?.totalPages || data?.pagination?.maxPage || (data?.pagination?.hasNext ? page + 1 : page) || 1,
        animeList: Array.isArray(list) ? list.map(mapAnimeBasic) : [],
      };
    },
    
    getEpisodeDetail: async (slug: string): Promise<EpisodeDetail> => {
      const cleanSlug = slug.replace(/\s+/g, '-');
      const data = await fetchApi(`${prefix}/episode/${cleanSlug}`);
      return {
        title: data?.title || data?.episode || '',
        animeSlug: data?.animeId || data?.donghua_details?.slug || data?.anime_slug || data?.slug || '',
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
          // Anoboy format: streams[]
          if (data?.streams && Array.isArray(data.streams)) {
            return data.streams.map((s: any) => ({
              serverId: '',
              quality: s.name || 'Default',
              url: s.url || ''
            }));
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
      const data = await fetchApi(`${prefix}/search/${encodeURIComponent(keyword)}`, { cache: 'no-store' });
      const list = data?.animeList || data?.anime_list || data?.donghuaList || data?.search_results || data?.search || data;
      return Array.isArray(list) ? list.map(mapAnimeBasic) : (Array.isArray(data?.data) ? data.data.map(mapAnimeBasic) : []);
    },
    
    getServerUrl: async (serverId: string): Promise<{ url: string }> => {
      return fetchApi(`${prefix}/server/${serverId}`, { cache: 'no-store' });
    },
    
    getBatchDownload: async (slug: string): Promise<{ url: string } | null> => {
      if (provider === 'donghua') return null; // Donghua doesn't support batch?
      const cleanSlug = slug.replace(/\s+/g, '-');
      // Pass silent: true because many anime don't have batch, and the API throws 500s for them
      return fetchApi(`${prefix}/batch/${cleanSlug}`, { silent: true }, 0); 
    }
  };
};

export const api = getApi('otakudesu'); // Default fallback for untracked usages
