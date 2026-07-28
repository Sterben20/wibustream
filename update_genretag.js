const fs = require('fs');
const path = require('path');

function walkSync(dir, filelist = []) {
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    if (fs.statSync(dirFile).isDirectory()) {
      filelist = walkSync(dirFile, filelist);
    } else {
      if (dirFile.endsWith('.tsx')) filelist.push(dirFile);
    }
  });
  return filelist;
}

const files = walkSync('src/app/[provider]');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf-8');
  let changed = false;

  const newContent = content.replace(/<GenreTag\s/g, '<GenreTag provider={params.provider} ');
  if (newContent !== content) {
    fs.writeFileSync(file, newContent);
    console.log('Updated GenreTag in ' + file);
  }
});
