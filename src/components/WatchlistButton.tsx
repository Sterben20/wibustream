"use client";

import { useWatchlist, WatchlistItem } from '@/hooks/useWatchlist';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface WatchlistButtonProps {
  anime: WatchlistItem;
  className?: string;
  iconOnly?: boolean;
}

export function WatchlistButton({ anime, className, iconOnly = false }: WatchlistButtonProps) {
  const { toggleWatchlist, isInWatchlist, isLoaded } = useWatchlist();
  const [isAnimating, setIsAnimating] = useState(false);

  // Avoid hydration mismatch by not rendering until loaded
  if (!isLoaded) return null;

  const isSaved = isInWatchlist(anime.slug, anime.provider);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAnimating(true);
    toggleWatchlist(anime);
    setTimeout(() => setIsAnimating(false), 300);
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "flex items-center justify-center transition-all duration-300",
        isAnimating ? "scale-110" : "scale-100",
        iconOnly ? "w-10 h-10 rounded-full" : "manga-button flex items-center gap-2",
        isSaved 
          ? (iconOnly ? "bg-brand-red text-white border-brand-red shadow-none" : "!bg-brand-red !text-white !shadow-none !translate-x-[2px] !translate-y-[2px]") 
          : (iconOnly ? "bg-brand-white/90 text-brand-dark border-2 border-brand-dark backdrop-blur-sm shadow-solid hover:bg-brand-red hover:text-white" : ""),
        className
      )}
      title={isSaved ? "Remove from Watchlist" : "Add to Watchlist"}
    >
      {isSaved ? <BookmarkCheck size={iconOnly ? 20 : 18} fill="currentColor" /> : <Bookmark size={iconOnly ? 20 : 18} />}
      {!iconOnly && <span>{isSaved ? "SAVED" : "ADD TO WATCHLIST"}</span>}
    </button>
  );
}
