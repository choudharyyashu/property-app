const fs = require('fs');
const p = 'src/components/wll/TenantPortal.tsx';
let c = fs.readFileSync(p, 'utf8');
c = c.replace(/color:\s*'(#1E293B|#0F172A)'/g, "color: '#142544'");
fs.writeFileSync(p, c, 'utf8');
console.log('Replaced text colors in TenantPortal');

