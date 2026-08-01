"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getApi, Provider, AnimeBasic } from '@/lib/api';
import Link from 'next/link';
import { HDImage } from './HDImage';

export function SearchBar({ className }: { className?: string }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AnimeBasic[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const params = useParams();
  const provider = (params?.provider as string) || 'otakudesu';
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchResults = async () => {
      if (query.length < 3) {
        setResults([]);
        return;
      }
      setIsSearching(true);
      try {
        const api = getApi(provider as Provider);
        const data = await api.searchAnime(query);
        setResults(data.slice(0, 5)); // show top 5
      } catch (error) {
        console.error("Search failed", error);
      } finally {
        setIsSearching(false);
      }
    };

    const debounce = setTimeout(() => {
      if (query) fetchResults();
    }, 500);

    return () => clearTimeout(debounce);
  }, [query, provider]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setIsOpen(false);
      router.push(`/${provider}/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <div ref={wrapperRef} className={cn("relative w-full max-w-md z-50", className)}>
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="SEARCH ANIME..."
          className="w-full bg-brand-white border-3 border-brand-dark px-4 py-2 font-mono text-sm uppercase placeholder:text-brand-dark/50 focus:outline-none focus:border-brand-red focus:shadow-[4px_4px_0px_0px_rgba(232,53,28,1)] transition-all"
        />
        <button 
          type="submit" 
          className="absolute right-0 top-0 bottom-0 px-3 bg-brand-dark text-brand-light border-l-3 border-brand-dark hover:bg-brand-red hover:border-brand-red transition-colors"
        >
          <Search size={18} />
        </button>
      </form>

      {isOpen && query.length >= 3 && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 md:translate-x-0 md:left-auto md:right-0 mt-2 w-[calc(100vw-2rem)] max-w-[340px] md:max-w-none md:w-[400px] bg-brand-white border-3 border-brand-dark shadow-solid overflow-hidden flex flex-col z-[100]">
          {isSearching ? (
             <div className="p-4 text-center font-mono text-sm">Searching...</div>
          ) : results.length > 0 ? (
            <>
              {results.map((anime) => (
                <Link 
                  key={anime.slug} 
                  href={`/${provider}/detail/${anime.slug}`}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-2 border-b-2 border-brand-dark/10 hover:bg-brand-dark hover:text-brand-light transition-colors"
                >
                  <div className="relative w-12 h-16 shrink-0 border-2 border-brand-dark bg-brand-light">
                    <HDImage originalSrc={anime.poster} title={anime.title} alt={anime.title} fill className="object-cover" />
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="font-display text-sm truncate">{anime.title}</span>
                    <span className="font-mono text-xs opacity-70">{anime.status}</span>
                  </div>
                </Link>
              ))}
              <Link
                href={`/${provider}/search?q=${encodeURIComponent(query)}`}
                onClick={() => setIsOpen(false)}
                className="p-2 text-center font-mono text-xs uppercase bg-brand-light hover:bg-brand-red hover:text-white transition-colors border-t-3 border-brand-dark"
              >
                View All Results
              </Link>
            </>
          ) : (
            <div className="p-4 text-center font-mono text-sm">No results found</div>
          )}
        </div>
      )}
    </div>
  );
}
