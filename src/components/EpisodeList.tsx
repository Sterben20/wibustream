import Link from 'next/link';
import { Play } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Episode {
  title: string;
  slug: string;
  date: string;
}

interface EpisodeListProps {
  episodes: Episode[];
  provider: string;
  className?: string;
  currentEpisodeSlug?: string;
}

export function EpisodeList({ episodes, provider, className, currentEpisodeSlug }: EpisodeListProps) {
  if (!episodes || episodes.length === 0) return null;

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <h3 className="font-display text-2xl mb-2 flex items-center gap-2">
        <span className="w-2 h-6 bg-brand-red inline-block"></span>
        EPISODES ({episodes.length})
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {episodes.map((ep, index) => {
          const isCurrent = currentEpisodeSlug === ep.slug;
          
          // Extract episode number from title or slug
          const epNumMatch = ep.title?.match(/episode\s*(\d+)/i) || ep.slug?.match(/episode-(\d+)/i);
          const epNum = epNumMatch ? epNumMatch[1] : String(episodes.length - index);
          
          return (
            <Link 
              key={ep.slug} 
              href={`/${provider}/watch/${ep.slug}`}
              className={cn(
                "group flex items-center gap-3 p-3 border-3 transition-all duration-200",
                isCurrent 
                  ? "border-brand-red bg-brand-red text-white shadow-none translate-x-1 translate-y-1" 
                  : "border-brand-dark bg-brand-white shadow-solid hover:bg-brand-red hover:text-white hover:border-brand-red hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
              )}
            >
              {/* Episode Number Badge */}
              <div className={cn(
                "shrink-0 w-10 h-10 flex items-center justify-center font-display text-lg border-2",
                isCurrent 
                  ? "border-white bg-white/20 text-white" 
                  : "border-brand-dark bg-brand-dark text-brand-light group-hover:border-white group-hover:bg-white/20 group-hover:text-white"
              )}>
                {epNum}
              </div>
              
              <div className="flex flex-col overflow-hidden flex-1 min-w-0">
                <span className="font-display text-sm truncate whitespace-nowrap" title={ep.title}>
                  {ep.title}
                </span>
                <span className={cn("font-mono text-xs mt-0.5", isCurrent ? "text-brand-light/80" : "text-brand-dark/70 group-hover:text-brand-light/80")}>
                  {ep.date}
                </span>
              </div>
              
              <div className={cn(
                "shrink-0 w-7 h-7 flex items-center justify-center border-2 rounded-full transition-transform",
                isCurrent ? "border-white bg-brand-white text-brand-red" : "border-brand-dark group-hover:border-white group-hover:bg-brand-white group-hover:text-brand-red"
              )}>
                <Play size={12} fill="currentColor" className="ml-0.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
