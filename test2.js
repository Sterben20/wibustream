fetch('http://localhost:3000/donghua').then(r => r.text()).then(t => {
  const imgs = t.split('<img').slice(1).map(s => {
    const match = s.match(/src="([^"]+)"/);
    return match ? match[1] : null;
  }).filter(Boolean);
  console.log(imgs.slice(0, 5));
});