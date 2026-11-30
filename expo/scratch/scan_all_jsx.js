const fs = require('fs');

function scan(file) {
  console.log('=== Scanning', file, '===');
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, idx) => {
    if (line.includes('style={{') && (line.includes('#0') || line.includes('#1') || line.includes('#fff') || line.includes('#FFF'))) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
    if (line.includes('<Ionicons') && line.includes('color=')) {
      if (line.includes('#FFFFFF') || line.includes('#fff') || line.includes('#040711') || line.includes('#0')) {
        console.log(`Line ${idx + 1} (Ionicons): ${line.trim()}`);
      }
    }
  });
}

scan('src/app/(tabs)/rent.tsx');
scan('src/app/(tabs)/properties.tsx');

