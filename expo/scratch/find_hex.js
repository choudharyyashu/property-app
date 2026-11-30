const fs = require('fs');

function findHexInFile(file, hexes) {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  console.log('=== In', file, '===');
  lines.forEach((line, idx) => {
    hexes.forEach(h => {
      if (line.includes(h)) {
        console.log(`L${idx+1}: [${h}] ${line.trim()}`);
      }
    });
  });
}

findHexInFile('src/app/(tabs)/tenants.tsx', ['#040711']);
findHexInFile('src/app/(tabs)/rent.tsx', ['#040711', '#131D35']);
findHexInFile('src/app/(tabs)/properties.tsx', ['#040711', '#1E293B', '#090F1E', '#15203B', '#111E3B', '#131D35', '#111A2E']);

