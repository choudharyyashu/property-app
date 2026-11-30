const http = require('http');

http.get('http://localhost:8081/index.bundle?platform=android&dev=true', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    // Find all module paths that look like src/
    const matches = data.match(/["'][^"']*src\/[^"']*["']/g) || [];
    console.log('src/ matches in bundle:', [...new Set(matches)]);
    
    // Find all router paths
    const routeMatches = data.match(/EXPO_ROUTER_APP_ROOT/g);
    console.log('EXPO_ROUTER_APP_ROOT in bundle:', !!routeMatches);

    // Find what EXPO_ROUTER_APP_ROOT is set to
    const rootMatches = data.match(/process\.env\.EXPO_ROUTER_APP_ROOT\s*\|\|\s*["'][^"']+["']/g);
    console.log('APP ROOT matches:', rootMatches);
  });
});

