const fs = require('fs');

const content = fs.readFileSync('src/app/(tabs)/rent.tsx', 'utf8');
const stylesStart = content.indexOf('const styles = StyleSheet.create({');
console.log('styles starts at index:', stylesStart);
const stylesBlock = content.slice(stylesStart);
const lines = stylesBlock.split('\n');
console.log('Total styles lines:', lines.length);

