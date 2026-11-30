const fs = require('fs');

const content = fs.readFileSync('src/app/(tabs)/rent.tsx', 'utf8');
const stylesStart = content.indexOf('const styles = StyleSheet.create({');
const stylesBlock = content.slice(stylesStart);
fs.writeFileSync('scratch/rent_styles_original.txt', stylesBlock, 'utf8');
console.log('Saved original rent styles to scratch/rent_styles_original.txt');

