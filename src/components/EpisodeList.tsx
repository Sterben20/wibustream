'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Play, Check } from 'lucide-react';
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
  const [watched, setWatched] = useState<Set<string>>(new Set());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    const loadWatched = () => {
      const stored = localStorage.getItem('watched_episodes');
      if (stored) {
        try {
          setWatched(new Set(JSON.parse(stored)));
        } catch {}
      }
    };
    
    loadWatched();
    
    window.addEventListener('watched_episodes_updated', loadWatched);
    return () => {
      window.removeEventListener('watched_episodes_updated', loadWatched);
    };
  }, []);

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
          const isWatched = mounted && watched.has(ep.slug);
          
          // Extract episode number from title or slug
          const epNumMatch = ep.title?.match(/episode\s*(\d+)/i) || ep.slug?.match(/episode-(\d+)/i);
          const epNum = epNumMatch ? epNumMatch[1] : String(episodes.length - index);
          
          return (
            <Link 
              key={ep.slug} 
              href={`/${provider}/watch/${ep.slug}`}
              className={cn(
                "group flex items-center gap-3 p-3 border-3 transition-all duration-200 relative overflow-hidden",
                isCurrent 
                  ? "border-brand-red bg-brand-red text-white shadow-none translate-x-1 translate-y-1" 
                  : isWatched 
                    ? "border-brand-dark bg-brand-white/50 opacity-75 shadow-solid hover:opacity-100 hover:bg-brand-red hover:text-white hover:border-brand-red hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
                    : "border-brand-dark bg-brand-white shadow-solid hover:bg-brand-red hover:text-white hover:border-brand-red hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
              )}
            >
              {/* Watched background pattern if watched */}
              {isWatched && !isCurrent && (
                <div className="absolute inset-0 dot-pattern opacity-10 pointer-events-none z-0"></div>
              )}

              {/* Episode Number Badge */}
              <div className={cn(
                "shrink-0 w-10 h-10 flex items-center justify-center font-display text-lg border-2 relative z-10",
                isCurrent 
                  ? "border-white bg-white/20 text-white" 
                  : "border-brand-dark bg-brand-dark text-brand-light group-hover:border-white group-hover:bg-white/20 group-hover:text-white"
              )}>
                {epNum}
              </div>
              
              <div className="flex flex-col overflow-hidden flex-1 min-w-0 relative z-10">
                <span className="font-display text-sm truncate whitespace-nowrap" title={ep.title}>
                  {ep.title}
                </span>
                <span className={cn("font-mono text-xs mt-0.5", isCurrent ? "text-brand-light/80" : "text-brand-dark/70 group-hover:text-brand-light/80")}>
                  {ep.date}
                </span>
              </div>
              
              <div className={cn(
                "shrink-0 w-7 h-7 flex items-center justify-center border-2 rounded-full transition-transform relative z-10",
                isCurrent ? "border-white bg-brand-white text-brand-red" : "border-brand-dark group-hover:border-white group-hover:bg-brand-white group-hover:text-brand-red"
              )}>
                {isWatched && !isCurrent ? (
                  <Check size={14} strokeWidth={3} className={cn("text-brand-dark group-hover:text-brand-red")} />
                ) : (
                  <Play size={12} fill="currentColor" className="ml-0.5" />
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
