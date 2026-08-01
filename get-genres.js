fetch('https://otakudesu.blog/genre-list/').then(r=>r.text()).then(t=>{ 
  const matches = [...t.matchAll(/<a href="\/genres\/([^\/]+)\/"[^>]*>(.*?)<\/a>/g)]; 
  const genres = matches.map(m => ({slug: m[1], name: m[2]})); 
  console.log(JSON.stringify(genres)); 
}).catch(console.error)
