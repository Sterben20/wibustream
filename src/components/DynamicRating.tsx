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
      .replace(/Subtitle Indonesia/gi, "")
      .replace(/Sub Indo/gi, "")
      .replace(/Episode \d+/gi, "")
      .replace(/Season \d+/gi, "")
      .replace(/S\d+/gi, "")
      .replace(/\(TV\)/gi, "")
      .replace(/Part \d+/gi, "")
      .trim();

    const cacheKey = `wibu_anilist_rating_${cleanTitle}`;
    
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
        observer.disconnect();
        
        // Random delay to avoid hitting AniList rate limits (90/min)
        const staggeredDelay = Math.floor(Math.random() * 2000) + 100;
        
        timeoutId = setTimeout(() => {
          if (!isMounted) return;
          
          const query = `
            query ($search: String) {
              Media (search: $search, type: ANIME, sort: SEARCH_MATCH) {
                averageScore
              }
            }
          `;

          fetch("https://graphql.anilist.co", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Accept": "application/json",
            },
            body: JSON.stringify({ query, variables: { search: cleanTitle } })
          })
            .then(res => {
              if (!res.ok) throw new Error("AniList API Error");
              return res.json();
            })
            .then(data => {
              if (!isMounted) return;
              
              const fetchedScore = data?.data?.Media?.averageScore;
              if (fetchedScore) {
                // AniList returns 0-100, we want 0.0-10.0
                const scoreStr = (fetchedScore / 10).toFixed(2);
                setScore(scoreStr);
                localStorage.setItem(cacheKey, JSON.stringify({
                  score: scoreStr,
                  timestamp: Date.now()
                }));
              } else {
                 localStorage.setItem(cacheKey, JSON.stringify({
                    score: null,
                    timestamp: Date.now()
                 }));
              }
            })
            .catch(err => {
              console.error("Failed to fetch AniList rating for", cleanTitle, err);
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
