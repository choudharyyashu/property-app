const http = require('http');

http.get('http://localhost:8081/index.bundle?platform=android&dev=true', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const idx = data.indexOf('home.tsx');
    if (idx !== -1) {
      console.log('Context around home.tsx:');
      console.log(data.slice(Math.max(0, idx - 200), idx + 200));
    } else {
      console.log('home.tsx not found');
    }
  });
});

