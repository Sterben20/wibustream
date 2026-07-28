const fs = require('fs');
const glob = require('glob');
const files = glob.sync('src/app/[provider]/**/*.tsx');

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf-8');
  let changed = false;

  // Add provider={params.provider} to AnimeCard
  if (content.includes('<AnimeCard')) {
    // Note: The pages already have `params` available from the Page Props.
    // Replace <AnimeCard ... /> with <AnimeCard provider={params.provider} ... />
    // Using regex to match <AnimeCard
    const newContent = content.replace(/<AnimeCard\s/g, '<AnimeCard provider={params.provider} ');
    if (newContent !== content) {
      content = newContent;
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(file, content);
    console.log('Updated AnimeCard in ' + file);
  }
});
