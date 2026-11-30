const http = require('http');

http.get('http://localhost:8081/index.bundle?platform=android&dev=true', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    // Find __d(..., 1888, ...)
    const idx = data.indexOf(',1888,');
    if (idx !== -1) {
      console.log('--- FOUND MODULE 1888 ---');
      console.log(data.slice(Math.max(0, idx - 500), idx + 100));
    } else {
      console.log('1888 not found with ,1888,');
      // Look for 1888)
      const idx2 = data.indexOf('1888');
      console.log('First 1888 at:', idx2);
    }
  });
});

