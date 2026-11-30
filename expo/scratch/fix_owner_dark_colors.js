const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '../src/components/wll/OwnerPortal.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Clean theme object
const oldTheme = `  const theme = {
    isDark: isDarkMode,
    rootBg: isDarkMode ? '#060B18' : '#EFF6FF',
    headerBg: isDarkMode ? '#0A1024' : '#FFFFFF',
    headerBorder: isDarkMode ? '#172342' : '#DCE6F5',
    menuBarBg: isDarkMode ? '#080E1F' : '#FFFFFF',
    menuBarBorder: isDarkMode ? '#172342' : '#DCE6F5',
    cardBg: isDarkMode ? '#091024' : '#FFFFFF',
    cardBorder: isDarkMode ? '#15213F' : '#DCE6F5',
    subCardBg: isDarkMode ? '#0E172E' : '#F8FAFC',
    subCardBorder: isDarkMode ? '#1E293B' : '#DCE6F5',
    btnBg: isDarkMode ? '#0E172E' : '#F1F5F9',
    btnBorder: isDarkMode ? '#1E293B' : '#DCE6F5',
    tabBg: isDarkMode ? '#0F172A' : '#F1F5F9',
    tabBorder: isDarkMode ? '#1E293B' : '#DCE6F5',
    tabText: isDarkMode ? '#94A3B8' : '#64748B',
    textPrimary: isDarkMode ? '#FFFFFF' : '#142544',
    textSecondary: isDarkMode ? '#94A3B8' : '#64748B',
    textMuted: isDarkMode ? '#64748B' : '#94A3B8',
    brandTitle: isDarkMode ? '#FFFFFF' : '#142544',
    subTitle: isDarkMode ? '#60A5FA' : '#1765F5',
    tableHeaderBg: isDarkMode ? '#0F172A' : '#F8FAFC',
    tableRowBorder: isDarkMode ? '#0E172E' : '#F1F5F9',
    inputBg: isDarkMode ? '#091024' : '#FFFFFF',
    inputBorder: isDarkMode ? '#15213F' : '#DCE6F5',
    dialogBg: isDarkMode ? '#0B132B' : '#FFFFFF',
    dialogBorder: isDarkMode ? '#1E293B' : '#DCE6F5',
  };`;

const newTheme = `  const theme = {
    isDark: false,
    rootBg: '#EFF6FF',
    headerBg: '#FFFFFF',
    headerBorder: '#DCE6F5',
    menuBarBg: '#FFFFFF',
    menuBarBorder: '#DCE6F5',
    cardBg: '#FFFFFF',
    cardBorder: '#DCE6F5',
    subCardBg: '#F8FAFF',
    subCardBorder: '#DCE6F5',
    btnBg: '#F8FAFF',
    btnBorder: '#DCE6F5',
    tabBg: '#F8FAFF',
    tabBorder: '#DCE6F5',
    tabText: '#64748B',
    textPrimary: '#142544',
    textSecondary: '#64748B',
    textMuted: '#94A3B8',
    brandTitle: '#142544',
    subTitle: '#1765F5',
    primaryBlue: '#1765F5',
    secondaryBlue: '#3B82F6',
    hoverBg: '#E8F1FF',
    tableHeaderBg: '#F8FAFF',
    tableRowBorder: '#DCE6F5',
    inputBg: '#F8FAFF',
    inputBorder: '#DCE6F5',
    dialogBg: '#FFFFFF',
    dialogBorder: '#DCE6F5',
  };`;

if (content.includes(oldTheme)) {
  content = content.replace(oldTheme, newTheme);
  console.log('Replaced theme object.');
} else {
  console.log('Theme object target did not match exactly, applying regex...');
  content = content.replace(/const theme = \{[\s\S]*?\};\n/, newTheme + '\n');
}

// 2. Replace dark hex codes in styles
const styleMap = [
  { from: /#060B18/g, to: '#EFF6FF' },
  { from: /#0A1024/g, to: '#FFFFFF' },
  { from: /#172342/g, to: '#DCE6F5' },
  { from: /#080E1F/g, to: '#FFFFFF' },
  { from: /#091024/g, to: '#FFFFFF' },
  { from: /#15213F/g, to: '#DCE6F5' },
  { from: /#0E172E/g, to: '#F8FAFF' },
  { from: /#0F172A/g, to: '#F8FAFF' },
  { from: /#1E293B20/g, to: '#DCE6F540' },
  { from: /#1E293B/g, to: '#DCE6F5' },
  { from: /#0B132B/g, to: '#FFFFFF' },
  { from: /#050917/g, to: '#F8FAFF' },
  { from: /#040817/g, to: '#F8FAFF' },
  { from: /#1E3A8A/g, to: '#EFF6FF' },
];

styleMap.forEach(({ from, to }) => {
  content = content.replace(from, to);
});

fs.writeFileSync(filePath, content, 'utf8');
console.log('Finished updating OwnerPortal.tsx');

