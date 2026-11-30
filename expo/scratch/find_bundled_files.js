const http = require('http');
const fs = require('fs');

http.get('http://localhost:8081/index.bundle?platform=android&dev=true', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    // Find all __d(function(...) definitions with file paths
    const regex = /__d\(function\s*\([^)]*\)\s*\{[\s\S]*?\},\s*([0-9]+),\s*\[([\s\S]*?)\]\s*\);/g;
    // Or search for require.context or Expo Router route map
    const routeMapMatch = data.match(/require\.context\([^)]*\)/g);
    console.log('require.context matches:', routeMapMatch);
    
    // Look for routes in data
    const ctx = data.match(/ctx\s*=\s*require\.context\([^)]*\)/g);
    console.log('ctx matches:', ctx);

    // Search for words like "login.tsx" or "login"
    const fileMatches = data.match(/[a-zA-Z0-9_\-\.\/]+\.tsx/g) || [];
    const uniqueFiles = [...new Set(fileMatches.filter(f => !f.includes('node_modules')))];
    console.log('Unique tsx files in bundle:', uniqueFiles);
  });
});

