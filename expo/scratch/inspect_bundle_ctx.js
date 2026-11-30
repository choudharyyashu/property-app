const http = require('http');

http.get('http://localhost:8081/index.bundle?platform=android&dev=true', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    // Find _ctx in bundle
    let pos = 0;
    while ((pos = data.indexOf('_ctx', pos)) !== -1) {
      console.log('--- FOUND _ctx at', pos, '---');
      console.log(data.slice(Math.max(0, pos - 100), pos + 250));
      pos += 5;
    }
  });
});

