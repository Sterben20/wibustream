import { Metadata } from 'next';
import { getApi, Provider } from '@/lib/api';
import { EpisodeList } from '@/components/EpisodeList';
import { ServerSelector } from '@/components/ServerSelector';
import { BackButton } from '@/components/BackButton';
import { WatchedTracker } from '@/components/WatchedTracker';
import { EpisodeCountdown } from '@/components/EpisodeCountdown';

export async function generateMetadata({ params }: { params: { provider: string, slug: string } }): Promise<Metadata> {
  try {
    const api = getApi(params.provider as Provider);
    const episode = await api.getEpisodeDetail(params.slug);
    return {
      title: `Watch ${episode.title} | WIBU`,
      description: `Watch ${episode.title} online on WIBU Anime Stream.`,
    };
  } catch {
    return { title: 'Watch Anime | WIBU' };
  }
}

export default async function WatchPage({ params }: { params: { provider: string, slug: string } }) {
  const api = getApi(params.provider as Provider);
  
  let episode;
  try {
    episode = await api.getEpisodeDetail(params.slug);
  } catch (err) {
    console.error("WatchPage Error:", err);
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-4xl md:text-6xl uppercase mb-4 text-brand-red">SERVER ERROR</h1>
        <p className="font-mono text-lg opacity-70 mb-4">
          Failed to load episode details from <span className="uppercase font-bold">{params.provider}</span>.
        </p>
        <p className="font-mono text-sm opacity-50 mb-8">
          The upstream API server may be temporarily down, or the video has been removed.
        </p>
        <a href={`/${params.provider}`} className="manga-button">
          &larr; BACK TO HOME
        </a>
      </div>
    );
  }


  // Get initial video URL from the first available server
  let videoUrl = episode.videoUrl || '';
  if (!videoUrl && episode.servers && episode.servers.length > 0) {
    // Check if first server has a direct URL (Donghua)
    if (episode.servers[0].url) {
      videoUrl = episode.servers[0].url;
    } else if (episode.servers[0].serverId) {
      try {
        const serverData = await api.getServerUrl(episode.servers[0].serverId);
        videoUrl = serverData.url || '';
      } catch (error) {
        console.error(error);
        console.error("Failed to fetch server url");
      }
    }
  }
  
  // Need to get all episodes from the anime detail because episode endpoint doesn't return full list in some providers
  let anime = null;
  if (episode.animeSlug) {
    try {
      anime = await api.getAnimeDetail(episode.animeSlug);
    } catch {}
  }
  const episodes = anime?.episodes && anime.episodes.length > 0 ? [...anime.episodes] : [...(episode.episodes || [])];
  
  // Ensure the current episode is in the list (sometimes missing from Anime Detail API)
  if (episodes.length > 0 && !episodes.some(ep => ep.slug === params.slug)) {
    // Determine if array is ascending or descending by checking episode numbers
    const getEpNum = (str?: string) => {
      if (!str) return 0;
      const match = str.match(/episode\s*(\d+)/i) || str.match(/-(\d+)(?:-|$)/);
      return match ? parseInt(match[1]) : 0;
    };
    
    // Check if other episodes use a short numeric title
    const usesNumericTitle = episodes.length > 0 && episodes[0]?.title && /^\d+$/.test(episodes[0].title.trim());
    const currentEpNum = getEpNum(episode.title) || getEpNum(params.slug);

    const newEp = {
      title: usesNumericTitle && currentEpNum > 0 ? String(currentEpNum) : (episode.title || 'Latest Episode'),
      slug: params.slug,
      date: 'LATEST'
    };
    

    
    const firstNum = getEpNum(episodes[0].title) || getEpNum(episodes[0].slug);
    const lastNum = getEpNum(episodes[episodes.length - 1].title) || getEpNum(episodes[episodes.length - 1].slug);
    
    if (firstNum > 0 && lastNum > 0 && firstNum < lastNum) {
      // Ascending order (1, 2, 3...) -> Add to end
      episodes.push(newEp);
    } else {
      // Descending order or unknown -> Add to start
      episodes.unshift(newEp);
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <BackButton />
      <WatchedTracker episodeSlug={params.slug} />
      <div className="mb-6">
        <h1 className="font-display text-2xl md:text-4xl uppercase mb-2">{episode.title}</h1>
        <div className="flex items-center gap-3 font-mono text-sm uppercase opacity-70 mb-4">
          <span>{episode.episode || 'EPISODE'}</span>
        </div>
        <EpisodeCountdown title={anime?.title || episode.title} />
      </div>
      
      {/* Video Player + Server Selector */}
      <ServerSelector 
        servers={episode.servers} 
        initialVideoUrl={videoUrl}
        provider={params.provider}
      />

      {(episode.prevEpisode || episode.animeSlug || episode.nextEpisode) && (
        <div className="flex flex-col md:flex-row gap-4 mb-12 border-t-4 border-b-4 border-brand-dark py-4">
          {episode.prevEpisode ? (
            <a href={`/${params.provider}/watch/${episode.prevEpisode}`} className="manga-button flex-1 text-center">
              &larr; PREVIOUS
            </a>
          ) : (
            <div className="flex-1"></div>
          )}
          
          {episode.animeSlug ? (
            <a href={`/${params.provider}/detail/${episode.animeSlug}`} className="manga-button bg-brand-white text-brand-dark hover:bg-brand-dark hover:text-brand-light flex-1 text-center">
               ALL EPISODES
            </a>
          ) : (
             <div className="flex-1"></div>
          )}
          
          {episode.nextEpisode ? (
            <a href={`/${params.provider}/watch/${episode.nextEpisode}`} className="manga-button flex-1 text-center">
              NEXT &rarr;
            </a>
          ) : (
            <div className="flex-1"></div>
          )}
        </div>
      )}
      
      {/* Related Episodes */}
      {episodes.length > 0 && (
        <div className="mt-12 p-6 border-4 border-brand-dark bg-brand-white shadow-[8px_8px_0px_0px_var(--shadow-color)] relative overflow-hidden">
           <div className="absolute inset-0 dot-pattern opacity-10 pointer-events-none"></div>
           <div className="relative z-10">
             <EpisodeList provider={params.provider} episodes={episodes} currentEpisodeSlug={params.slug} />
           </div>
        </div>
      )}
    </div>
  );
}
