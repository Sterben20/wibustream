import { getApi } from './src/lib/api'; 
async function main() { 
  const api = getApi('otakudesu'); 
  const ongoing = await api.getOngoingAnime(1); 
  const animeSlug = ongoing.animeList[0].slug; 
  console.log('Testing anime slug:', animeSlug);
  const animeData = await api.getAnimeDetail(animeSlug);
  const epSlug = animeData.episodes[0].slug;
  console.log('Testing episode slug:', epSlug);
  const epData = await api.getEpisodeDetail(epSlug); 
  console.log('Episode servers count:', epData.servers.length); 
  if (epData.servers.length > 0) { 
    console.log('First server:', epData.servers[0]);
    try {
      const srv = await api.getServerUrl(epData.servers[0].serverId); 
      console.log('Server URL:', srv); 
    } catch(e) {
      console.error('getServerUrl error:', e.message);
    }
  } 
} 
main();
