const http = require('http');

http.get('http://localhost:8081/index.bundle?platform=android&dev=true', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Contains TenantPortal:', data.includes('TenantPortal'));
    console.log('Contains OwnerPortal:', data.includes('OwnerPortal'));
    console.log('Contains LoginScreen:', data.includes('LoginScreen'));
    console.log('Contains Access Gate:', data.includes('Access Gate'));
    console.log('Contains Skyline:', data.includes('skylineapartments'));
    
    // Find all occurrences of skyline
    const idx = data.indexOf('skylineapartments');
    if (idx !== -1) {
      console.log('Context around skyline:', data.slice(idx - 100, idx + 100));
    }
  });
});

