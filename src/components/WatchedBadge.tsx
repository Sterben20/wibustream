'use client';

import { useState, useEffect } from 'react';
import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';

export function WatchedBadge({ episodeSlug, className }: { episodeSlug: string, className?: string }) {
  const [isWatched, setIsWatched] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    const checkWatched = () => {
      const stored = localStorage.getItem('watched_episodes');
      if (stored) {
        try {
          const watched = new Set(JSON.parse(stored));
          setIsWatched(watched.has(episodeSlug));
        } catch {}
      }
    };
    
    checkWatched();
    
    window.addEventListener('watched_episodes_updated', checkWatched);
    return () => {
      window.removeEventListener('watched_episodes_updated', checkWatched);
    };
  }, [episodeSlug]);

  if (!mounted || !isWatched) return null;

  return (
    <div className={cn("flex items-center gap-1 bg-brand-dark/90 text-brand-light px-2 py-1 border-2 border-brand-light shadow-solid text-xs font-bold uppercase rounded-sm z-30 w-fit", className)}>
      <Check size={14} strokeWidth={3} className="text-brand-red" />
      <span>Watched</span>
    </div>
  );
}
