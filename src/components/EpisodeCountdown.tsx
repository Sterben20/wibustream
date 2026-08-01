"use client";

import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface CountdownProps {
  title: string;
}

export function EpisodeCountdown({ title }: CountdownProps) {
  const [airingData, setAiringData] = useState<{ airingAt: number; episode: number } | null>(null);
  const [timeLeft, setTimeLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!title) return;

    const cacheKey = `wibu_countdown_${title}`;
    
    const checkCache = () => {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          // If the airing time is still in the future, use it
          if (parsed.airingAt * 1000 > Date.now()) {
            setAiringData(parsed);
            setLoading(false);
            return true;
          }
        } catch {
          // invalid JSON cache, ignore
        }
      }
      return false;
    };

    if (checkCache()) return;

    const query = `
      query ($search: String) {
        Media (search: $search, type: ANIME, sort: SEARCH_MATCH) {
          nextAiringEpisode {
            airingAt
            episode
          }
        }
      }
    `;

    // Clean title for better search results, same logic as HDImage
    const cleanTitle = title
      .replace(/Subtitle Indonesia/gi, "")
      .replace(/Sub Indo/gi, "")
      .replace(/Episode \d+/gi, "")
      .replace(/Season \d+/gi, "")
      .replace(/S\d+/gi, "")
      .replace(/\(TV\)/gi, "")
      .replace(/Part \d+/gi, "")
      .trim();

    fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({ query, variables: { search: cleanTitle } })
    })
    .then(res => res.json())
    .then(data => {
      const nextEp = data?.data?.Media?.nextAiringEpisode;
      if (nextEp && nextEp.airingAt) {
        setAiringData(nextEp);
        localStorage.setItem(cacheKey, JSON.stringify(nextEp));
      } else {
        // Cache a dummy value for 12 hours so we don't spam if it doesn't have a countdown
        localStorage.setItem(cacheKey, JSON.stringify({ airingAt: (Date.now() / 1000) + (12 * 3600), episode: -1 }));
      }
    })
    .catch(err => {
      console.error("Failed to fetch countdown for", cleanTitle, err);
    })
    .finally(() => {
      setLoading(false);
    });
  }, [title]);

  useEffect(() => {
    if (!airingData || airingData.episode === -1) return;

    const updateTimer = () => {
      const now = Math.floor(Date.now() / 1000);
      const diff = airingData.airingAt - now;

      if (diff <= 0) {
        setTimeLeft(null); // Airing now or passed
        return;
      }

      setTimeLeft({
        d: Math.floor(diff / (60 * 60 * 24)),
        h: Math.floor((diff % (60 * 60 * 24)) / (60 * 60)),
        m: Math.floor((diff % (60 * 60)) / 60),
        s: Math.floor(diff % 60)
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [airingData]);

  if (loading || !airingData || airingData.episode === -1 || !timeLeft) return null;

  return (
    <div className="flex items-center gap-4 bg-brand-white border-3 border-brand-dark shadow-solid p-3 mb-6 w-full max-w-sm">
      <div className="bg-brand-red text-white p-2 flex items-center justify-center shrink-0">
        <Clock size={24} />
      </div>
      <div className="flex-1">
        <p className="font-mono text-xs uppercase font-bold text-brand-dark/70 mb-1">
          Episode {airingData.episode} Airing In
        </p>
        <div className="font-display text-2xl leading-none flex gap-2">
          {timeLeft.d > 0 && <span>{timeLeft.d}D</span>}
          <span>{timeLeft.h.toString().padStart(2, '0')}H</span>
          <span>{timeLeft.m.toString().padStart(2, '0')}M</span>
          <span className="text-brand-red">{timeLeft.s.toString().padStart(2, '0')}S</span>
        </div>
      </div>
    </div>
  );
}
