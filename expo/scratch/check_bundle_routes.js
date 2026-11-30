const http = require('http');

http.get('http://localhost:8081/index.bundle?platform=android&dev=true', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Bundle length:', data.length);
    // Find all occurrences of login
    const lines = data.split('\n');
    const loginMatches = lines.filter(l => l.toLowerCase().includes('login') && !l.includes('node_modules'));
    console.log('Login occurrences outside node_modules:', loginMatches.length);
    loginMatches.slice(0, 10).forEach(m => console.log('  MATCH:', m.slice(0, 100)));
  });
});

