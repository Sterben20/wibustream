import { getApi, Provider, AnimeBasic } from '@/lib/api';
import { AnimeCard } from '@/components/AnimeCard';
import { Pagination } from '@/components/Pagination';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ongoing Anime | WIBU',
};

export default async function OngoingPage({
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
    data = await api.getOngoingAnime(page);
  } catch (error) {
    console.error(`Failed to fetch ongoing anime for ${params.provider}:`, error);
  }
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-end justify-between mb-8 border-b-4 border-brand-dark pb-2">
        <h1 className="font-display text-4xl md:text-5xl uppercase flex items-center gap-4">
          <span className="w-4 h-4 bg-brand-red inline-block rotate-45"></span>
          ONGOING ANIME
        </h1>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
        {data.animeList.map(anime => {
          // If provider is anoboy, we fetch from /home which returns episode slugs, so we must set isEpisode=true
          const isEpisode = params.provider === 'anoboy' || !!(anime.slug.includes('episode') && params.provider !== 'otakudesu');
          return <AnimeCard provider={params.provider} key={anime.slug} anime={anime} isEpisode={isEpisode} isNew={true} />;
        })}
      </div>

      <Pagination currentPage={page} maxPage={data.maxPage} />
    </div>
  );
}
