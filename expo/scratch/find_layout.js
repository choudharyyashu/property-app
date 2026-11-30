const http = require('http');

http.get('http://localhost:8081/index.bundle?platform=android&dev=true', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('_layout.tsx in bundle?', data.includes('_layout.tsx'));
    console.log('global.css in bundle?', data.includes('global.css'));
    console.log('WhatsLandlord in bundle?', data.includes('WhatsLandlord'));
    console.log('whatslandlord in bundle?', data.includes('whatslandlord'));
    
    // Find all occurrences of "WhatsLandlord"
    let pos = 0;
    while ((pos = data.indexOf('WhatsLandlord', pos)) !== -1) {
      console.log('Found WhatsLandlord at pos', pos, ':', data.slice(pos - 30, pos + 50));
      pos += 13;
    }
  });
});

