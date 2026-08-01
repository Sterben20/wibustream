import { getApi, Provider, AnimeBasic } from '@/lib/api';
import { AnimeCard } from '@/components/AnimeCard';

export const metadata = {
  title: 'Search Results | WIBU',
};

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: { provider: string };
  searchParams: { q?: string };
}) {
  const query = searchParams.q || '';
  const api = getApi(params.provider as Provider);
  
  let results: AnimeBasic[] = [];
  try {
    results = query.length >= 3 ? await api.searchAnime(query) : [];
  } catch (err) {
    console.error("Search API Error:", err);
    // results remains empty array
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-end justify-between mb-8 border-b-4 border-brand-dark pb-2">
        <h1 className="font-display text-4xl md:text-5xl uppercase">
          SEARCH RESULTS: <span className="text-brand-red">{query || '...'}</span>
        </h1>
      </div>
      
      {query.length < 3 ? (
        <div className="py-20 text-center border-4 border-brand-dark bg-brand-white shadow-solid">
           <h2 className="font-display text-2xl uppercase mb-2">Query too short</h2>
           <p className="font-mono text-sm opacity-70 uppercase">Please enter at least 3 characters to search.</p>
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {results.map(anime => (
            <AnimeCard provider={params.provider} key={anime.slug} anime={anime} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center border-4 border-brand-dark bg-brand-white shadow-solid relative overflow-hidden">
           <div className="absolute inset-0 dot-pattern opacity-10 pointer-events-none"></div>
           <h2 className="font-display text-4xl uppercase mb-2 relative z-10">NOT FOUND</h2>
           <p className="font-mono text-sm opacity-70 uppercase relative z-10">No anime matches your search query.</p>
        </div>
      )}
    </div>
  );
}
