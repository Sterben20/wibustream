import { HDImage } from './HDImage';
import Link from 'next/link';
import { AnimeBasic } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Play } from 'lucide-react';
import { DynamicRating } from './DynamicRating';
import { WatchedBadge } from './WatchedBadge';
import { WatchlistButton } from './WatchlistButton';

interface AnimeCardProps {
  anime: AnimeBasic;
  provider: string;
  className?: string;
  isEpisode?: boolean;
  isNew?: boolean;
}

export function AnimeCard({ anime, provider, className, isEpisode = false, isNew = false }: AnimeCardProps) {
  // Determine if it's an episode or anime link
  const isSearchFallback = anime.slug.startsWith('SEARCH:');
  const linkHref = isSearchFallback 
    ? `/${provider}/search?q=${encodeURIComponent(anime.slug.replace('SEARCH:', ''))}`
    : `/${provider}/${isEpisode ? 'watch' : 'detail'}/${anime.slug}`;

  return (
    <Link href={linkHref} className={cn("group block relative w-full", className)}>
      <div className="manga-card relative aspect-[3/4] overflow-hidden group-hover:border-brand-red">
        {/* Halftone / Dot pattern overlay on hover for that manga feel */}
        <div className="absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none mix-blend-overlay bg-[url('/halftone.png')] bg-repeat" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '4px 4px' }}></div>
        
        <HDImage
          originalSrc={anime.poster}
          title={anime.title} alt={anime.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105 group-hover:grayscale-[50%] filter"
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
        />
        
        {/* Watchlist Button */}
        <div className="absolute top-2 right-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <WatchlistButton anime={{ ...anime, provider }} iconOnly={true} />
        </div>
        
        {/* Status/Episode Badge */}
        <div className="absolute top-2 left-2 z-20 flex flex-col gap-1 items-start">
          {/* Watched Badge (Only for episodes) */}
          {isEpisode && <WatchedBadge episodeSlug={anime.slug} />}
          {anime.status && (
            <div className={cn(
              "manga-tag shadow-solid text-white",
              anime.status.toLowerCase() === 'ongoing' ? 'bg-brand-red' : 'bg-brand-dark'
            )}>
              {anime.status}
            </div>
          )}
          {anime.episode && (
            <>
              <div className="manga-tag bg-brand-white shadow-solid text-brand-dark">
                {anime.episode}
              </div>
              {(anime.status?.toLowerCase() === 'ongoing' || isEpisode || isNew) && (
                <div className="manga-tag bg-brand-red shadow-solid text-brand-white animate-pulse">
                  NEW
                </div>
              )}
            </>
          )}
        </div>

        {/* Play Button Overlay */}
        <div className="absolute inset-0 z-20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
           <div className="bg-brand-red text-white p-3 rounded-full border-2 border-white shadow-solid scale-50 group-hover:scale-100 transition-transform duration-300">
             <Play fill="currentColor" size={24} />
           </div>
        </div>
        
        {/* Bottom Title Area */}
        <div className="absolute bottom-0 left-0 right-0 z-20 bg-brand-white border-t-3 border-brand-dark p-3 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <h3 className="font-display text-lg leading-tight line-clamp-2 truncate whitespace-normal">
            {anime.title}
          </h3>
          <div className="flex items-center justify-between mt-1">
            {anime.type && (
              <p className="font-mono text-xs text-brand-dark opacity-70">
                {anime.type}
              </p>
            )}
            <DynamicRating 
              title={anime.title} 
              initialScore={anime.score} 
              className="font-mono text-xs font-bold text-brand-red" 
            />
          </div>
        </div>
      </div>
      
      {/* Default Title (visible when not hovered) */}
      <div className="mt-3 group-hover:opacity-0 transition-opacity duration-200">
        <h3 className="font-display text-lg leading-tight line-clamp-2">
          {anime.title}
        </h3>
        <div className="flex items-center justify-between mt-1">
           {anime.type && (
            <span className="font-mono text-xs text-brand-dark opacity-70">
              {anime.type}
            </span>
          )}
          <DynamicRating 
            title={anime.title} 
            initialScore={anime.score} 
            className="font-mono text-xs font-bold text-brand-red" 
          />
        </div>
      </div>
    </Link>
  );
}
