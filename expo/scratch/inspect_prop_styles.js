const fs = require('fs');

const content = fs.readFileSync('src/app/(tabs)/properties.tsx', 'utf8');
const stylesStart = content.indexOf('const styles = StyleSheet.create({');
console.log('properties styles starts at index:', stylesStart);
const stylesBlock = content.slice(stylesStart);
fs.writeFileSync('scratch/properties_styles_original.txt', stylesBlock, 'utf8');
console.log('Saved original properties styles to scratch/properties_styles_original.txt');

