"use client";

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface DynamicRatingProps {
  title: string;
  initialScore?: string;
  className?: string;
  showStar?: boolean;
}

export function DynamicRating({ title, initialScore, className, showStar = true }: DynamicRatingProps) {
  const [score, setScore] = useState<string | null>(initialScore || null);
  const [loading, setLoading] = useState<boolean>(!initialScore);
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // If we already have a valid score from the server (not empty and not 0), use it and stop.
    if (initialScore && initialScore.trim() !== '' && initialScore !== '0' && initialScore !== '0.00' && initialScore.toLowerCase() !== 'n/a') {
      setScore(initialScore);
      setLoading(false);
      return;
    }

    if (!title) {
      setLoading(false);
      return;
    }

    const cleanTitle = title
      .replace(/Sub Indo/gi, "")
      .replace(/Season \d+/gi, "")
      .replace(/S\d+/gi, "")
      .replace(/\(TV\)/gi, "")
      .replace(/Part \d+/gi, "")
      .trim();

    const cacheKey = `wibu_mal_rating_${cleanTitle}`;
    
    const checkCache = () => {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          // Cache for 7 days
          if (parsed.timestamp && Date.now() - parsed.timestamp < 7 * 24 * 60 * 60 * 1000) {
            if (parsed.score) setScore(parsed.score);
            setLoading(false);
            return true;
          }
        } catch {
           // Invalid JSON cache
        }
      }
      return false;
    };

    if (checkCache()) return;

    let isMounted = true;
    let timeoutId: NodeJS.Timeout;

    // Use IntersectionObserver to only fetch when the card is in viewport
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        // Stop observing once it's in view to prevent refetching if scrolling up and down
        observer.disconnect();
        
        // Add a random delay between 500ms and 3500ms to stagger requests and avoid Jikan 3req/sec rate limit
        const staggeredDelay = Math.floor(Math.random() * 3000) + 500;
        
        timeoutId = setTimeout(() => {
          if (!isMounted) return;
          
          fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(cleanTitle)}&limit=1`)
            .then(res => {
              if (res.status === 429) {
                console.warn("Jikan API rate limit reached for", cleanTitle);
                return null;
              }
              return res.json();
            })
            .then(data => {
              if (!isMounted) return;
              
              if (data && data.data && data.data.length > 0) {
                const fetchedScore = data.data[0].score;
                if (fetchedScore) {
                  const scoreStr = fetchedScore.toString();
                  setScore(scoreStr);
                  localStorage.setItem(cacheKey, JSON.stringify({
                    score: scoreStr,
                    timestamp: Date.now()
                  }));
                } else {
                  // Anime found but no score available yet
                  localStorage.setItem(cacheKey, JSON.stringify({
                    score: null,
                    timestamp: Date.now()
                  }));
                }
              } else {
                 // Not found, cache null to avoid refetching
                 localStorage.setItem(cacheKey, JSON.stringify({
                    score: null,
                    timestamp: Date.now()
                 }));
              }
            })
            .catch(err => {
              console.error("Failed to fetch MAL rating for", cleanTitle, err);
            })
            .finally(() => {
              if (isMounted) setLoading(false);
            });
        }, staggeredDelay);
      }
    }, { threshold: 0.1 });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      isMounted = false;
      observer.disconnect();
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [title, initialScore]);

  return (
    <div ref={containerRef} className={cn("inline-flex items-center", className)}>
      {showStar && <span className="mr-1">★</span>}
      {loading ? (
        <span className="opacity-50 animate-pulse">...</span>
      ) : (
        <span>{score ? score : 'N/A'}</span>
      )}
    </div>
  );
}
