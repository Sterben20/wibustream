"use client";

import { useState } from 'react';
import { ScheduleData } from '@/lib/api';
import { AnimeCard } from '@/components/AnimeCard';
import { cn } from '@/lib/utils';
import { useParams } from 'next/navigation';

export function ScheduleTabs({ schedule }: { schedule: ScheduleData[] }) {
  // Try to default to current day, or just the first item
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long' });
  const defaultTab = schedule.find(s => s.hari.toLowerCase() === today.toLowerCase())?.hari || schedule[0]?.hari;
  
  const [activeTab, setActiveTab] = useState(defaultTab);
  const params = useParams();
  const provider = (params?.provider as string) || 'otakudesu';

  if (!schedule || schedule.length === 0) return null;

  const activeData = schedule.find(s => s.hari === activeTab)?.animeList || [];

  return (
    <div className="w-full">
      {/* Tabs Header */}
      <div className="flex overflow-x-auto border-b-4 border-brand-dark mb-6 hide-scrollbar">
        {schedule.map((s) => (
          <button
            key={s.hari}
            onClick={() => setActiveTab(s.hari)}
            className={cn(
              "px-6 py-3 font-display text-xl uppercase tracking-wider whitespace-nowrap transition-colors border-b-4 -mb-[4px]",
              activeTab === s.hari 
                ? "border-brand-red text-brand-red bg-brand-red/5" 
                : "border-transparent text-brand-dark/50 hover:text-brand-dark hover:bg-brand-dark/5"
            )}
          >
            {s.hari}
          </button>
        ))}
      </div>
      
      {/* Tab Content */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {activeData.length > 0 ? (
          activeData.map(anime => (
             <AnimeCard key={anime.slug} anime={anime} provider={provider} />
          ))
        ) : (
          <div className="col-span-full py-12 text-center font-mono text-brand-dark/50 uppercase">
             No releases today
          </div>
        )}
      </div>
    </div>
  );
}
