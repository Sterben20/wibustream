fetch('http://localhost:3000/donghua').then(r => r.text()).then(t => {
  console.log(t.split('src="').slice(1,4).map(s => s.split('"')[0]));
});
