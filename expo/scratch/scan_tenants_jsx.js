const fs = require('fs');

const content = fs.readFileSync('src/app/(tabs)/tenants.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('style={{') && (line.includes('#0') || line.includes('#1') || line.includes('#fff') || line.includes('#FFF'))) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
  if (line.includes('<Ionicons') && line.includes('color=')) {
    if (line.includes('#FFFFFF') || line.includes('#fff') || line.includes('#0') || line.includes('#1')) {
      console.log(`Line ${idx + 1} (Ionicons): ${line.trim()}`);
    }
  }
});

