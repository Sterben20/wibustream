import { Metadata } from 'next';
import { HDImage } from '@/components/HDImage';
import { getApi, Provider } from '@/lib/api';
import { GenreTag } from '@/components/GenreTag';
import { EpisodeList } from '@/components/EpisodeList';
import { Download } from 'lucide-react';
import { BackButton } from '@/components/BackButton';
import { EpisodeCountdown } from '@/components/EpisodeCountdown';
import { cn } from '@/lib/utils';
import { DynamicRating } from '@/components/DynamicRating';
import { WatchlistButton } from '@/components/WatchlistButton';

export async function generateMetadata({ params }: { params: { provider: string, slug: string } }): Promise<Metadata> {
  try {
    const api = getApi(params.provider as Provider);
    const anime = await api.getAnimeDetail(params.slug);
    return {
      title: `${anime.title} | WIBU`,
      description: anime.synopsis.slice(0, 160),
    };
  } catch {
    return { title: 'Anime Detail | WIBU' };
  }
}

export default async function AnimeDetailPage({ params }: { params: { provider: string, slug: string } }) {
  const api = getApi(params.provider as Provider);
  
  let anime;
  try {
    anime = await api.getAnimeDetail(params.slug);
  } catch {
    anime = null;
  }
  
  if (!anime || !anime.title) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-4xl md:text-6xl uppercase mb-4">SERVER ERROR</h1>
        <p className="font-mono text-lg opacity-70 mb-4">
          Failed to load anime details from <span className="uppercase font-bold">{params.provider}</span>.
        </p>
        <p className="font-mono text-sm opacity-50 mb-8">
          The upstream API server may be temporarily down or this anime is unavailable. Please try again later.
        </p>
        <a href={`/${params.provider}`} className="manga-button">
          &larr; BACK TO HOME
        </a>
      </div>
    );
  }
  
  // Try to fetch batch download link if available (ignoring errors if not)
  let batchData = null;
  try {
    batchData = await api.getBatchDownload(params.slug);
  } catch {
    // Ignore, not all anime have batch
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <BackButton />
      {/* Top Section */}
      <div className="flex flex-col md:flex-row gap-8 mb-12">
        {/* Poster */}
        <div className="w-full md:w-1/3 lg:w-1/4 shrink-0 relative">
          <div className="manga-card aspect-[3/4] relative w-full pointer-events-none">
            <HDImage 
              originalSrc={anime.poster} 
              title={anime.title} alt={anime.title} 
              fill 
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"
            />
            <DynamicRating 
              title={anime.title} 
              initialScore={anime.score} 
              className="absolute top-2 right-2 manga-tag bg-brand-red text-white shadow-solid text-lg" 
            />
          </div>
          {batchData && batchData.url && (
            <a 
              href={batchData.url} 
              target="_blank" 
              rel="noreferrer"
              className="mt-6 manga-button w-full flex items-center justify-center gap-2"
            >
              <Download size={18} /> BATCH DOWNLOAD
            </a>
          )}
          <div className="mt-4">
            <WatchlistButton 
              anime={{
                title: anime.title,
                slug: params.slug,
                poster: anime.poster,
                status: anime.status,
                type: anime.type,
                provider: params.provider
              }}
              className="w-full"
            />
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 flex flex-col">
          <h1 className="font-display text-4xl md:text-6xl uppercase tracking-tighter mb-4">{anime.title}</h1>
          
          <div className="flex flex-wrap gap-2 mb-6">
            <div className={cn(
              "manga-tag text-white",
              anime.status?.toLowerCase() === 'ongoing' ? 'bg-brand-red' : 'bg-brand-dark'
            )}>{anime.status}</div>
            <div className="manga-tag bg-brand-white text-brand-dark">{anime.type}</div>
            <div className="manga-tag bg-brand-white text-brand-dark">{anime.duration}</div>
          </div>

          {/* Countdown widget only if Ongoing */}
          {anime.status?.toLowerCase() === 'ongoing' && (
            <div className="mb-6">
              <EpisodeCountdown title={anime.title} />
            </div>
          )}

          <div className="flex flex-wrap gap-2 mb-8">
            {anime.genres?.map(g => (
              <GenreTag provider={params.provider} key={g.slug} name={g.name} slug={g.slug} />
            ))}
          </div>

          <div className="mb-8 p-6 border-4 border-brand-dark bg-brand-white shadow-[8px_8px_0px_0px_rgba(10,12,16,1)] relative">
            <div className="absolute inset-0 dot-pattern opacity-10 pointer-events-none"></div>
            <h3 className="font-display text-2xl mb-4 relative z-10">SYNOPSIS</h3>
            <p className="font-sans leading-relaxed relative z-10 whitespace-pre-line">{anime.synopsis}</p>
          </div>
          
          {anime.connections && anime.connections.length > 0 && (
            <div className="mb-8 p-6 border-4 border-brand-dark bg-brand-white shadow-[8px_8px_0px_0px_rgba(10,12,16,1)] relative">
              <div className="absolute inset-0 dot-pattern opacity-10 pointer-events-none"></div>
              <h3 className="font-display text-2xl mb-4 relative z-10 flex items-center gap-2">
                <span className="w-3 h-3 bg-brand-red inline-block rotate-45"></span>
                RELATED ANIME
              </h3>
              <div className="flex flex-col gap-2 relative z-10">
                {anime.connections.map((c, i) => (
                  <a 
                    key={i} 
                    href={`/${params.provider}/detail/${c.slug}`}
                    className="font-mono text-sm border-l-4 border-brand-dark pl-3 py-1 hover:border-brand-red hover:text-brand-red transition-colors"
                  >
                    {c.title}
                  </a>
                ))}
              </div>
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-4 font-mono text-sm uppercase">
            <div className="border-l-4 border-brand-red pl-3">
              <span className="opacity-60 block">STUDIO</span>
              <strong>{anime.studio}</strong>
            </div>
            <div className="border-l-4 border-brand-dark pl-3">
              <span className="opacity-60 block">RELEASED</span>
              <strong>{anime.released}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Episodes */}
      <section className="mt-16">
        <EpisodeList provider={params.provider} episodes={anime.episodes} />
      </section>
    </div>
  );
}
