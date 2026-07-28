const fs = require('fs');
const file = 'src/app/[provider]/page.tsx';
let content = fs.readFileSync(file, 'utf-8');
content = content.replace(/href="\/ongoing"/g, 'href={`/${params.provider}/ongoing`}');
content = content.replace(/href="\/schedule"/g, 'href={`/${params.provider}/schedule`}');
content = content.replace(/href="\/complete"/g, 'href={`/${params.provider}/complete`}');
content = content.replace(/href="\/genre"/g, 'href={`/${params.provider}/genre`}');
fs.writeFileSync(file, content);
console.log('Fixed Links in ' + file);
