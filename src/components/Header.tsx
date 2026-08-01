"use client";

import Link from 'next/link';
import { SearchBar } from './SearchBar';
import { ThemeToggle } from './ThemeToggle';
import { useParams, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export function Header() {
  const params = useParams();
  const pathname = usePathname();
  
  // Extract provider from URL, default to otakudesu
  const currentProvider = (params?.provider as string) || 'otakudesu';
  
  // If we are on root (e.g. '/' or not inside a provider yet), we still want the tabs to work.
  // The tabs will just link to `/otakudesu`, `/samehadaku`, `/donghua`

  const providers = [
    { id: 'otakudesu', label: 'ANIME' },
    // { id: 'samehadaku', label: 'SAMEHADAKU' },
    { id: 'donghua', label: 'DONGHUA' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-brand-light border-b-3 border-brand-dark shadow-solid before:absolute before:inset-0 before:bg-[url('/halftone.png')] before:bg-repeat before:opacity-10 before:pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, var(--dot-color) 1px, transparent 1px)', backgroundSize: '4px 4px' }}>
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between relative z-10 bg-brand-light/90 backdrop-blur-sm py-4 gap-4">
        {/* Top Row: Logo & Search & Theme */}
        <div className="flex items-center justify-between w-full md:w-auto gap-3 md:gap-4">
          <Link href={`/${currentProvider}`} className="flex items-center gap-2 group relative shrink-0">
            <div className="absolute -inset-2 bg-brand-red opacity-0 group-hover:opacity-100 transition-opacity -z-10 skew-x-12"></div>
            <span className="font-display text-4xl tracking-tighter uppercase text-brand-dark group-hover:text-white transition-colors">WIBU</span>
            <span className="font-mono text-[10px] uppercase font-bold leading-none mt-2 hidden sm:block group-hover:text-white transition-colors">Anime<br/>Stream</span>
          </Link>
          
          <div className="flex-1 md:hidden">
            <SearchBar />
          </div>
          
          <div className="md:hidden">
            <ThemeToggle />
          </div>
        </div>
        
        {/* Middle Row: Provider Tabs (Brutalism) */}
        <div className="flex w-full md:w-auto justify-center md:flex-1 px-2 md:px-4 mt-2 md:mt-0">
          <div className="flex w-full md:w-auto border-3 border-brand-dark shadow-[4px_4px_0px_0px_rgba(10,12,16,1)] bg-brand-white overflow-hidden">
            {providers.map(p => {
              const isActive = currentProvider === p.id;
              // If we change provider, try to keep the same subpath (e.g. /ongoing), otherwise go to root
              let targetHref = `/${p.id}`;
              if (pathname) {
                const parts = pathname.split('/').filter(Boolean);
                if (providers.some(prov => prov.id === parts[0])) {
                  // Only preserve subpath for simple pages (ongoing, complete, schedule, genre)
                  // For pages with slugs (watch, detail, episode, search), go to provider home
                  const safeSubpages = ['ongoing', 'complete', 'schedule', 'genre'];
                  if (parts.length === 2 && safeSubpages.includes(parts[1])) {
                    parts[0] = p.id;
                    targetHref = '/' + parts.join('/');
                  } else {
                    targetHref = `/${p.id}`;
                  }
                }
              }
              return (
                <Link 
                  key={p.id} 
                  href={targetHref}
                  className={cn(
                    "flex-1 md:flex-none text-center px-2 md:px-4 py-2 font-display text-sm md:text-lg uppercase transition-all whitespace-nowrap",
                      isActive 
                        ? "bg-brand-red text-white" 
                        : "bg-transparent text-brand-dark hover:bg-brand-dark hover:text-white"
                  )}
                >
                  {p.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Bottom Row / Right Side: Nav & Search */}
        <div className="flex items-center w-full md:w-auto justify-start md:justify-end gap-6 mt-1 md:mt-0">
          <nav className="flex items-center justify-start md:justify-center gap-4 md:gap-6 font-mono text-[11px] sm:text-xs md:text-sm font-bold uppercase whitespace-nowrap overflow-x-auto hide-scrollbar w-full md:w-auto pb-2 md:pb-0 px-1 md:px-0">
            <Link href={`/${currentProvider}/ongoing`} className="hover:text-brand-red hover:underline decoration-2 underline-offset-4 transition-all">Ongoing</Link>
            <Link href={`/${currentProvider}/complete`} className="hover:text-brand-red hover:underline decoration-2 underline-offset-4 transition-all">Complete</Link>
            <Link href={`/${currentProvider}/schedule`} className="hover:text-brand-red hover:underline decoration-2 underline-offset-4 transition-all">Schedule</Link>
            <Link href={`/${currentProvider}/genre`} className="hover:text-brand-red hover:underline decoration-2 underline-offset-4 transition-all">Genres</Link>
            <Link href={`/${currentProvider}/watchlist`} className="hover:text-brand-red hover:underline decoration-2 underline-offset-4 transition-all text-brand-red md:text-brand-dark">Watchlist</Link>
          </nav>
          
          <div className="hidden md:block w-48 relative">
            <SearchBar />
          </div>
          
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
        </div>

      </div>
    </header>
  );
}
