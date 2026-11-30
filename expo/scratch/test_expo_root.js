const { getExpoBabelConfig } = require('babel-preset-expo');
console.log('babel-preset-expo loaded');

// Let's inspect expo-router plugin in babel
const babel = require('@babel/core');
const res = babel.transformSync('console.log(process.env.EXPO_ROUTER_APP_ROOT)', {
  presets: ['babel-preset-expo'],
  filename: 'src/app/index.tsx',
});
console.log('Result for src/app/index.tsx:', res.code);

const res2 = babel.transformSync('console.log(process.env.EXPO_ROUTER_APP_ROOT)', {
  presets: ['babel-preset-expo'],
  filename: 'node_modules/expo-router/_ctx.android.js',
});
console.log('Result for node_modules/expo-router/_ctx.android.js:', res2.code);

