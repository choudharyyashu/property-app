const fs = require('fs');

const content = fs.readFileSync('src/app/(tabs)/rent.tsx', 'utf8');
const stylesStart = content.indexOf('const styles = StyleSheet.create({');
const stylesBlock = content.slice(stylesStart);
const regex = /^\s*([a-zA-Z0-9_-]+):\s*\{/gm;
let match;
const keys = [];
while ((match = regex.exec(stylesBlock)) !== null) {
  keys.push(match[1]);
}
console.log('Style keys in rent.tsx:', keys);

