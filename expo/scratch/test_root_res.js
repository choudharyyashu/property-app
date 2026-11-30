const path = require('path');
process.env.EXPO_ROUTER_APP_ROOT = '../../src/app';

const fs = require('fs');
const relPath = path.resolve('node_modules/expo-router', process.env.EXPO_ROUTER_APP_ROOT);
console.log('Resolved path:', relPath);
console.log('Exists?', fs.existsSync(relPath));
if (fs.existsSync(relPath)) {
  console.log('Files inside:', fs.readdirSync(relPath));
}

