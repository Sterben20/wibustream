'use client';

import { useEffect } from 'react';

export function WatchedTracker({ episodeSlug }: { episodeSlug: string }) {
  useEffect(() => {
    if (!episodeSlug) return;
    
    try {
      const stored = localStorage.getItem('watched_episodes');
      const watched = stored ? new Set(JSON.parse(stored)) : new Set();
      
      if (!watched.has(episodeSlug)) {
        watched.add(episodeSlug);
        localStorage.setItem('watched_episodes', JSON.stringify(Array.from(watched)));
        
        // Dispatch a custom event so other components (like EpisodeList) can update if they are on the same page
        window.dispatchEvent(new Event('watched_episodes_updated'));
      }
    } catch (e) {
      console.error('Failed to save watched episode:', e);
    }
  }, [episodeSlug]);

  return null;
}
