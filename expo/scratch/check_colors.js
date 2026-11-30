const fs = require('fs');

function checkFile(file) {
  const content = fs.readFileSync(file, 'utf8');
  console.log('=== Checking', file, '===');
  const darkHex = content.match(/#(0[0-9a-fA-F]{5}|1[0-9a-fA-F]{5}|2[0-9a-fA-F]{5})/g) || [];
  const uniqueDark = [...new Set(darkHex)];
  console.log('Found dark hexes:', uniqueDark);
}

checkFile('src/app/(tabs)/tenants.tsx');
checkFile('src/app/(tabs)/rent.tsx');
checkFile('src/app/(tabs)/properties.tsx');

