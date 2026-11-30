const fs = require('fs');
const path = require('path');

const targetFiles = [
  'src/constants/theme.ts',
  'src/components/wll/OwnerPortal.tsx',
  'src/components/wll/TenantPortal.tsx',
  'src/components/wll/StaffPortal.tsx',
  'src/app/(tabs)/_layout.tsx',
  'src/app/(tabs)/dashboard.tsx',
  'src/app/(tabs)/properties.tsx',
  'src/app/(tabs)/rent.tsx',
  'src/app/(tabs)/tenants.tsx',
  'src/app/(tabs)/maintenance.tsx',
  'src/app/(tabs)/more.tsx',
  'src/app/(auth)/login.tsx',
  'src/app/(auth)/signup.tsx',
  'src/app/(auth)/forgot-password.tsx',
  'src/app/profile.tsx',
  'src/app/notifications.tsx',
  'src/app/reports.tsx',
  'src/app/onboarding.tsx',
  'src/app/splash.tsx',
  'src/app/_layout.tsx',
];

const colorReplacements = [
  // Primary blues
  { from: /#5267DF/gi, to: '#1765F5' },
  { from: /#4054C7/gi, to: '#1351C8' },
  { from: /#2563EB/gi, to: '#1765F5' },
  { from: /#1D4ED8/gi, to: '#1351C8' },
  
  // Text colors
  { from: /#172033/gi, to: '#142544' },
  { from: /#0F2342/gi, to: '#142544' },
  { from: /#0B1120/gi, to: '#142544' },
  { from: /#667085/gi, to: '#64748B' },
  { from: /#98A2B3/gi, to: '#94A3B8' },

  // Borders
  { from: /#E8EBF2/gi, to: '#DCE6F5' },
  { from: /#E2E8F0/gi, to: '#DCE6F5' },
  { from: /#D8DEFE/gi, to: '#DCE6F5' },
  { from: /#E0E7FF/gi, to: '#DCE6F5' },

  // Light Backgrounds
  { from: /#EEF0FF/gi, to: '#EFF6FF' },
  { from: /#EEF2FF/gi, to: '#EFF6FF' },
  { from: /#F8F9FC/gi, to: '#EFF6FF' },
  { from: /#F3F5F9/gi, to: '#F8FAFF' },
];

targetFiles.forEach(relPath => {
  const fullPath = path.resolve(__dirname, '..', relPath);
  if (!fs.existsSync(fullPath)) {
    console.log('Skipping missing:', relPath);
    return;
  }
  let content = fs.readFileSync(fullPath, 'utf8');
  let original = content;

  colorReplacements.forEach(({ from, to }) => {
    content = content.replace(from, to);
  });

  if (content !== original) {
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log('Updated theme in:', relPath);
  } else {
    console.log('No change needed in:', relPath);
  }
});

console.log('Global color replacement complete.');

