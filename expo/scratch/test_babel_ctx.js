const babel = require('@babel/core');
const fs = require('fs');

const code = fs.readFileSync('node_modules/expo-router/_ctx.android.js', 'utf8');
const result = babel.transformSync(code, {
  configFile: './babel.config.js',
  filename: 'node_modules/expo-router/_ctx.android.js',
  caller: { name: 'metro', platform: 'android' },
});

console.log('Transformed code:');
console.log(result.code);

