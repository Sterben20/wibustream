"use client";

import { useWatchlist } from '@/hooks/useWatchlist';
import { AnimeCard } from '@/components/AnimeCard';
import { Bookmark } from 'lucide-react';
import Link from 'next/link';

export default function WatchlistPage({ params }: { params: { provider: string } }) {
  const { watchlist, isLoaded } = useWatchlist();

  if (!isLoaded) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-4xl mb-4 animate-pulse">LOADING WATCHLIST...</h1>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto px-4 py-8 min-h-[60vh]">
      <div className="flex items-center gap-3 mb-8 border-b-4 border-brand-dark pb-4">
        <Bookmark size={32} className="text-brand-red" fill="currentColor" />
        <h1 className="font-display text-4xl md:text-5xl uppercase tracking-tighter">My Watchlist</h1>
      </div>
      
      {watchlist.length === 0 ? (
        <div className="text-center py-16 border-4 border-brand-dark border-dashed bg-brand-white shadow-[8px_8px_0px_0px_rgba(10,12,16,1)]">
          <h2 className="font-display text-2xl mb-4 opacity-70">YOUR WATCHLIST IS EMPTY</h2>
          <p className="font-mono text-sm opacity-60 mb-8 max-w-md mx-auto">
            You haven&apos;t saved any anime yet. Click the bookmark icon on any anime to add it to your watchlist.
          </p>
          <Link href={`/${params.provider}`} className="manga-button inline-flex items-center justify-center">
            DISCOVER ANIME
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6 pt-4">
          {watchlist.map((anime, i) => (
            <div key={`${anime.provider}-${anime.slug}-${i}`} className="relative group">
              {/* Show which provider this is saved from */}
              <div className="absolute top-[-10px] right-[-10px] z-40 bg-brand-dark text-white font-mono text-[10px] font-bold uppercase px-2 py-1 shadow-solid rotate-3 group-hover:bg-brand-red transition-colors pointer-events-none">
                {anime.provider}
              </div>
              <AnimeCard anime={anime} provider={anime.provider} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
