const http = require('http');

http.get('http://localhost:8081/index.bundle?platform=android&dev=true', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    let pos = 0;
    while ((pos = data.indexOf('_layout.tsx', pos)) !== -1) {
      console.log('--- FOUND _layout.tsx ---');
      console.log(data.slice(Math.max(0, pos - 150), pos + 350));
      pos += 11;
    }
  });
});

