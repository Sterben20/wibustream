import { getApi, Provider, AnimeBasic, Genre, ScheduleData } from '@/lib/api';
import { AnimeCard } from '@/components/AnimeCard';
import { GenreTag } from '@/components/GenreTag';
import { ScheduleTabs } from '@/components/ScheduleTabs';
import { GridParallax } from '@/components/GridParallax';
import Link from 'next/link';

export default async function Home({ params }: { params: { provider: string } }) {
  const api = getApi(params.provider as Provider);
  
  let homeData = { ongoing: [] as AnimeBasic[], complete: [] as AnimeBasic[] };
  let genres = [] as Genre[];
  let schedule = [] as ScheduleData[];

  try {
    homeData = await api.getHome();
  } catch (err) {
    console.error("Home API Error:", err);
  }

  try {
    genres = await api.getGenres();
  } catch (err) {
    console.error("Genres API Error:", err);
  }

  try {
    schedule = await api.getSchedule();
  } catch (err) {
    console.error("Schedule API Error:", err);
  }

  const topGenres = genres.slice(0, 15);
  const getIsEpisode = (slug: string) => params.provider === 'anoboy' || !!(slug.includes('episode') && params.provider !== 'otakudesu');

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col gap-16">
      
      {/* Hero Section */}
      <section className="relative border-4 border-brand-dark bg-brand-white shadow-[8px_8px_0px_0px_rgba(10,12,16,1)] overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
        <GridParallax />
        
        <div className="relative z-10 p-8 md:p-16 flex flex-col md:flex-row items-center gap-8">
           <div className="flex-1 space-y-6 relative">
              <div className="absolute -left-10 -top-10 text-[120px] font-display opacity-5 select-none pointer-events-none leading-none">ウブ</div>
              <h1 className="font-display text-5xl md:text-7xl leading-[0.9] tracking-tighter uppercase relative z-10">
                <span className="text-brand-red block">WIBU</span>
                STREAM
              </h1>
              <p className="font-mono text-sm max-w-md opacity-80 uppercase leading-relaxed relative z-10">
                MADE YOUR ANIME STREAMING EXPERIENCE BETTER THAN BEFORE.
              </p>
              
              <div className="flex flex-wrap gap-4 pt-4 relative z-10">
                <Link href={`/${params.provider}/ongoing`} className="manga-button">WATCH ONGOING</Link>
                <Link href={`/${params.provider}/schedule`} className="inline-flex items-center justify-center font-mono font-bold tracking-widest uppercase border-3 border-transparent px-6 py-2 transition-all hover:text-brand-red hover:underline decoration-2 underline-offset-4">SCHEDULE</Link>
              </div>
           </div>
           
           <div className="w-full md:w-1/3 relative z-10 rotate-2 hover:rotate-0 transition-transform duration-300">
             {homeData.ongoing[0] && (
               <div className="relative mt-6 md:mt-0">
                 <div className="absolute -top-4 -right-4 md:-top-6 md:-right-6 z-30 bg-brand-white text-brand-dark border-3 border-brand-dark px-4 py-2 font-display text-lg md:text-xl uppercase shadow-solid rotate-6 animate-pulse flex items-center gap-2">
                   <span className="text-brand-red">🔥</span> LATEST UPDATE
                 </div>
                 <AnimeCard provider={params.provider} anime={homeData.ongoing[0]} isEpisode={getIsEpisode(homeData.ongoing[0].slug)} isNew={true} />
               </div>
             )}
           </div>
        </div>
      </section>

      {/* Ongoing Section */}
      <section>
        <div className="flex items-end justify-between mb-8 border-b-4 border-brand-dark pb-2">
          <h2 className="font-display text-4xl md:text-5xl uppercase flex items-center gap-4">
            <span className="w-4 h-4 bg-brand-red inline-block rotate-45"></span>
            ONGOING
          </h2>
          <Link href={`/${params.provider}/ongoing`} className="font-mono text-sm font-bold uppercase hover:text-brand-red transition-colors flex items-center gap-1">
            VIEW ALL <span className="text-xl leading-none">&rarr;</span>
          </Link>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {homeData.ongoing.slice(1, 11).map(anime => (
            <AnimeCard provider={params.provider} key={anime.slug} anime={anime} isEpisode={getIsEpisode(anime.slug)} isNew={true} />
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href={`/${params.provider}/ongoing`} className="manga-button text-xl px-12 py-4 shadow-solid inline-flex items-center gap-3">
            SEE MORE ONGOING <span className="text-2xl leading-none">&rarr;</span>
          </Link>
        </div>
      </section>

      {/* Schedule Section */}
      {schedule && schedule.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-8 border-b-4 border-brand-dark pb-2">
            <h2 className="font-display text-4xl md:text-5xl uppercase flex items-center gap-4">
              <span className="w-4 h-4 border-4 border-brand-dark bg-transparent inline-block"></span>
              SCHEDULE
            </h2>
            <Link href={`/${params.provider}/schedule`} className="font-mono text-sm font-bold uppercase hover:text-brand-red transition-colors flex items-center gap-1">
              FULL SCHEDULE <span className="text-xl leading-none">&rarr;</span>
            </Link>
          </div>
          
          <ScheduleTabs schedule={schedule} />
        </section>
      )}

      {/* Complete Section */}
      {homeData.complete && homeData.complete.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-8 border-b-4 border-brand-dark pb-2">
            <h2 className="font-display text-4xl md:text-5xl uppercase flex items-center gap-4">
              <span className="w-4 h-4 bg-brand-dark inline-block"></span>
              COMPLETE
            </h2>
            <Link href={`/${params.provider}/complete`} className="font-mono text-sm font-bold uppercase hover:text-brand-red transition-colors flex items-center gap-1">
              VIEW ALL <span className="text-xl leading-none">&rarr;</span>
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {homeData.complete.slice(0, 10).map(anime => (
              <AnimeCard provider={params.provider} key={anime.slug} anime={anime} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link href={`/${params.provider}/complete`} className="manga-button text-xl px-12 py-4 shadow-solid inline-flex items-center gap-3">
              SEE MORE COMPLETE <span className="text-2xl leading-none">&rarr;</span>
            </Link>
          </div>
        </section>
      )}

      {/* Genres Section */}
      <section className="bg-brand-white border-4 border-brand-dark p-8 shadow-[8px_8px_0px_0px_rgba(10,12,16,1)] relative overflow-hidden">
        <div className="absolute inset-0 dot-pattern opacity-10 pointer-events-none"></div>
        <h2 className="font-display text-3xl uppercase mb-6 relative z-10">POPULAR GENRES</h2>
        <div className="flex flex-wrap gap-3 relative z-10">
          {topGenres.map(genre => (
            <GenreTag provider={params.provider} key={genre.slug} name={genre.name} slug={genre.slug} />
          ))}
          <Link href={`/${params.provider}/genre`} className="manga-tag bg-brand-dark text-brand-light hover:bg-brand-red border-transparent">ALL GENRES &rarr;</Link>
        </div>
      </section>
      
    </div>
  );
}
