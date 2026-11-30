const http = require('http');
const fs = require('fs');

http.get('http://localhost:8081/index.bundle?platform=android&dev=true', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    // Find all __d definitions
    const matches = data.match(/\/\/\s*([a-zA-Z0-9_\-\.\/\\]+\.(js|jsx|ts|tsx))/g) || [];
    console.log('Total file comments:', matches.length);
    console.log('Sample file comments:', matches.slice(0, 30));
  });
});

