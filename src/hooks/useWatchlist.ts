"use client";

import { useState, useEffect } from 'react';
import { AnimeBasic } from '@/lib/api';

export interface WatchlistItem extends AnimeBasic {
  provider: string;
}

const STORAGE_KEY = 'wibustream_watchlist';

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setWatchlist(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to parse watchlist", e);
    }
    setIsLoaded(true);
  }, []);

  const toggleWatchlist = (anime: WatchlistItem) => {
    setWatchlist(prev => {
      const exists = prev.some(item => item.slug === anime.slug && item.provider === anime.provider);
      let newList;
      if (exists) {
        newList = prev.filter(item => !(item.slug === anime.slug && item.provider === anime.provider));
      } else {
        newList = [anime, ...prev];
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newList));
      
      // Dispatch custom event to sync across tabs/components without reloading
      window.dispatchEvent(new CustomEvent('watchlist_updated', { detail: newList }));
      return newList;
    });
  };

  useEffect(() => {
    const handleSync = (e: CustomEvent<WatchlistItem[]>) => {
      setWatchlist(e.detail);
    };
    window.addEventListener('watchlist_updated', handleSync as EventListener);
    
    // Also listen to normal storage events for cross-tab sync
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        setWatchlist(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorage);
    
    return () => {
      window.removeEventListener('watchlist_updated', handleSync as EventListener);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const isInWatchlist = (slug: string, provider: string) => {
    return watchlist.some(item => item.slug === slug && item.provider === provider);
  };

  return { watchlist, toggleWatchlist, isInWatchlist, isLoaded };
}
