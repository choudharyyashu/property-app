const http = require('http');

http.get('http://localhost:8081/index.bundle?platform=android&dev=true', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    // Find all module IDs that contain "login" or "Tenant" or "src/app"
    const idx = data.indexOf('login.tsx');
    console.log('Index of login.tsx:', idx);
    const idx2 = data.indexOf('tenant@');
    console.log('Index of tenant@:', idx2);
    const idx3 = data.indexOf('tenants.tsx');
    console.log('Index of tenants.tsx:', idx3);
    const idx4 = data.indexOf('properties.tsx');
    console.log('Index of properties.tsx:', idx4);
    const idx5 = data.indexOf('dashboard.tsx');
    console.log('Index of dashboard.tsx:', idx5);
  });
});

