import { Metadata } from 'next';
import { getApi, Provider } from '@/lib/api';
import { AnimeCard } from '@/components/AnimeCard';
import { Pagination } from '@/components/Pagination';

export async function generateMetadata({ params }: { params: { provider: string, slug: string } }): Promise<Metadata> {
  const formattedSlug = params.slug.split('-').join(' ').toUpperCase();
  return {
    title: `${formattedSlug} Anime | WIBU`,
  };
}

export default async function GenreSlugPage({
  params,
  searchParams,
}: {
  params: { provider: string, slug: string };
  searchParams: { page?: string };
}) {
  const page = Number(searchParams.page) || 1;
  const api = getApi(params.provider as Provider);
  const data = await api.getAnimeByGenre(params.slug, page);
  const formattedSlug = params.slug.split('-').join(' ').toUpperCase();

  // Sort by rating (score) highest to lowest
  if (data && data.animeList) {
    data.animeList.sort((a, b) => {
      const scoreA = parseFloat(a.score) || 0;
      const scoreB = parseFloat(b.score) || 0;
      return scoreB - scoreA;
    });
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-end justify-between mb-8 border-b-4 border-brand-dark pb-2">
        <h1 className="font-display text-4xl md:text-5xl uppercase flex items-center gap-4">
          <span className="w-4 h-4 bg-brand-red inline-block"></span>
          GENRE: {formattedSlug}
        </h1>
      </div>
      
      {data.animeList.length > 0 ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {data.animeList.map(anime => (
              <AnimeCard provider={params.provider} key={anime.slug} anime={anime} />
            ))}
          </div>
          <Pagination currentPage={page} maxPage={data.maxPage} />
        </>
      ) : (
        <div className="py-20 text-center border-4 border-brand-dark bg-brand-white shadow-solid relative overflow-hidden">
           <div className="absolute inset-0 dot-pattern opacity-10 pointer-events-none"></div>
           <h2 className="font-display text-4xl uppercase mb-2 relative z-10">NOT FOUND</h2>
           <p className="font-mono text-sm opacity-70 uppercase relative z-10">No anime found for this genre.</p>
        </div>
      )}
    </div>
  );
}
