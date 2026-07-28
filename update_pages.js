const fs = require('fs');
const glob = require('glob');
const files = glob.sync('src/app/[provider]/**/*.tsx');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf-8');
  let changed = false;

  // Change api import
  if (content.includes("import { api } from '@/lib/api';")) {
    content = content.replace("import { api } from '@/lib/api';", "import { getApi, Provider } from '@/lib/api';");
    changed = true;
  }

  // Handle Home
  if (file.endsWith('page.tsx') && content.includes('export default async function Home() {')) {
    content = content.replace('export default async function Home() {', 'export default async function Home({ params }: { params: { provider: string } }) {\n  const api = getApi(params.provider as Provider);');
    changed = true;
  }
  
  // Handle OngoingPage
  if (file.endsWith('ongoing/page.tsx') && content.includes('export default async function OngoingPage({')) {
    content = content.replace('searchParams,', 'params,\n  searchParams,');
    content = content.replace('}: {', '}: {\n  params: { provider: string };');
    content = content.replace('const data = await api.getOngoingAnime(page);', 'const api = getApi(params.provider as Provider);\n  const data = await api.getOngoingAnime(page);');
    changed = true;
  }

  // Handle CompletePage
  if (file.endsWith('complete/page.tsx') && content.includes('export default async function CompletePage({')) {
    content = content.replace('searchParams,', 'params,\n  searchParams,');
    content = content.replace('}: {', '}: {\n  params: { provider: string };');
    content = content.replace('const data = await api.getCompleteAnime(page);', 'const api = getApi(params.provider as Provider);\n  const data = await api.getCompleteAnime(page);');
    changed = true;
  }

  // Handle SchedulePage
  if (file.endsWith('schedule/page.tsx') && content.includes('export default async function SchedulePage() {')) {
    content = content.replace('export default async function SchedulePage() {', 'export default async function SchedulePage({ params }: { params: { provider: string } }) {\n  const api = getApi(params.provider as Provider);');
    changed = true;
  }

  // Handle GenrePage
  if (file.endsWith('genre/page.tsx') && content.includes('export default async function GenrePage() {')) {
    content = content.replace('export default async function GenrePage() {', 'export default async function GenrePage({ params }: { params: { provider: string } }) {\n  const api = getApi(params.provider as Provider);');
    changed = true;
  }

  // Handle GenreDetailPage
  if (file.includes('genre/') && file.endsWith('page.tsx') && !file.endsWith('genre/page.tsx')) {
    content = content.replace('params: { slug: string }', 'params: { provider: string, slug: string }');
    content = content.replace('const data = await api.getAnimeByGenre(params.slug, page);', 'const api = getApi(params.provider as Provider);\n  const data = await api.getAnimeByGenre(params.slug, page);');
    changed = true;
  }

  // Handle SearchPage
  if (file.includes('search/') && file.endsWith('page.tsx')) {
    content = content.replace('params: { keyword: string }', 'params: { provider: string, keyword: string }');
    content = content.replace('const results = await api.searchAnime(params.keyword);', 'const api = getApi(params.provider as Provider);\n  const results = await api.searchAnime(params.keyword);');
    changed = true;
  }

  // Handle AnimeDetailPage
  if (file.includes('detail/') && file.endsWith('page.tsx')) {
    content = content.replace(/params\s*:\s*{\s*slug\s*:\s*string\s*}/g, 'params: { provider: string, slug: string }');
    content = content.replace('const anime = await api.getAnimeDetail(params.slug);', 'const api = getApi(params.provider as Provider);\n  const anime = await api.getAnimeDetail(params.slug);');
    
    // Also fix the nested batch download
    content = content.replace('batchData = await api.getBatchDownload(params.slug);', 'batchData = await api.getBatchDownload(params.slug);'); // api is already defined in scope
    changed = true;
  }

  // Handle EpisodePage
  if (file.includes('episode/') && file.endsWith('page.tsx')) {
    content = content.replace(/params\s*:\s*{\s*slug\s*:\s*string\s*}/g, 'params: { provider: string, slug: string }');
    content = content.replace('const episode = await api.getEpisodeDetail(params.slug);', 'const api = getApi(params.provider as Provider);\n  const episode = await api.getEpisodeDetail(params.slug);');
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
  }
});
