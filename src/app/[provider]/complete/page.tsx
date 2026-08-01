import { getApi, Provider, AnimeBasic } from '@/lib/api';
import { AnimeCard } from '@/components/AnimeCard';
import { Pagination } from '@/components/Pagination';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Completed Anime | WIBU',
};

export default async function CompletePage({
  params,
  searchParams,
}: {
  params: { provider: string };
  searchParams: { page?: string };
}) {
  const page = Number(searchParams.page) || 1;
  const api = getApi(params.provider as Provider);
  let data = { animeList: [] as AnimeBasic[], maxPage: 1 };
  try {
    data = await api.getCompleteAnime(page);
  } catch (error) {
    console.error(`Failed to fetch complete anime for ${params.provider}:`, error);
  }

  // Sort alphabetically A-Z
  if (data && data.animeList) {
    data.animeList.sort((a, b) => {
      return a.title.localeCompare(b.title);
    });
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-end justify-between mb-8 border-b-4 border-brand-dark pb-2">
        <h1 className="font-display text-4xl md:text-5xl uppercase flex items-center gap-4">
          <span className="w-4 h-4 bg-brand-dark inline-block"></span>
          COMPLETED ANIME
        </h1>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
        {data.animeList.map(anime => (
          <AnimeCard provider={params.provider} key={anime.slug} anime={anime} />
        ))}
      </div>

      <Pagination currentPage={page} maxPage={data.maxPage} />
    </div>
  );
}
