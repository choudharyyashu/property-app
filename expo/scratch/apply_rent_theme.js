const fs = require('fs');

let content = fs.readFileSync('src/app/(tabs)/rent.tsx', 'utf8');

// 1. Fix JSX inline icons & text
content = content.replace(
  '<Ionicons name="card-outline" size={20} color="#040711" />',
  '<Ionicons name="card-outline" size={20} color="#FFFFFF" />'
);
content = content.replace(
  '<Ionicons\n              name={subMenuDropdownOpen ? \'chevron-up\' : \'chevron-down\'}\n              size={18}\n              color="#040711"\n            />',
  '<Ionicons\n              name={subMenuDropdownOpen ? \'chevron-up\' : \'chevron-down\'}\n              size={18}\n              color="#FFFFFF"\n            />'
);
content = content.replace(
  /<Ionicons name="add" size={16} color="#040711" \/>/g,
  '<Ionicons name="add" size={16} color="#FFFFFF" />'
);
content = content.replace(
  '<Ionicons name="download-outline" size={15} color="#FFFFFF" />',
  '<Ionicons name="download-outline" size={15} color="#172033" />'
);
content = content.replace(
  '<Ionicons name="download-outline" size={14} color="#FFFFFF" />',
  '<Ionicons name="download-outline" size={14} color="#172033" />'
);
content = content.replace(
  '<Ionicons name="eye-off-outline" size={14} color="#FFFFFF" />',
  '<Ionicons name="eye-off-outline" size={14} color="#172033" />'
);
content = content.replace(
  '<Ionicons name="refresh" size={14} color="#FFFFFF" />',
  '<Ionicons name="refresh" size={14} color="#64748B" />'
);
content = content.replace(
  /placeholderTextColor="#64748B"/g,
  'placeholderTextColor="#94A3B8"'
);
content = content.replace(
  /placeholderTextColor="#475569"/g,
  'placeholderTextColor="#94A3B8"'
);
content = content.replace(
  /<Text style=\{\{ color: '#FFFFFF', fontWeight: '800' \}\}>/g,
  "<Text style={{ color: '#172033', fontWeight: '800' }}>"
);

// 2. Read original styles and transform them
const stylesStart = content.indexOf('const styles = StyleSheet.create({');
let stylesBlock = content.slice(stylesStart);

// Transform styles systematically
const replacements = [
  // Dark backgrounds to white or soft light
  [/backgroundColor: '#060A15'/g, "backgroundColor: '#FFFFFF'"],
  [/backgroundColor: '#090F1E'/g, "backgroundColor: '#FFFFFF'"],
  [/backgroundColor: '#060B18'/g, "backgroundColor: '#FFFFFF'"],
  [/backgroundColor: '#0B1325'/g, "backgroundColor: '#F8FAFC'"],
  [/backgroundColor: '#0B1224'/g, "backgroundColor: '#F8FAFC'"],
  [/backgroundColor: '#050811'/g, "backgroundColor: '#F8FAFC'"],
  [/backgroundColor: '#0E1A32'/g, "backgroundColor: '#EFF6FF'"],
  [/backgroundColor: '#040711'/g, "backgroundColor: '#2563EB'"],

  // Dark borders to light borders
  [/borderColor: '#15203B'/g, "borderColor: '#E2E8F0'"],
  [/borderColor: '#17233F'/g, "borderColor: '#E2E8F0'"],
  [/borderColor: '#1E293B'/g, "borderColor: '#E2E8F0'"],
  [/borderColor: '#131D35'/g, "borderColor: '#E2E8F0'"],
  [/borderColor: '#16223D'/g, "borderColor: '#E2E8F0'"],
  [/borderColor: '#111B33'/g, "borderColor: '#F1F5F9'"],
  [/borderColor: '#253559'/g, "borderColor: '#E2E8F0'"],
  [/borderBottomColor: '#131D35'/g, "borderBottomColor: '#E2E8F0'"],
  [/borderBottomColor: '#16223D'/g, "borderBottomColor: '#E2E8F0'"],
  [/borderBottomColor: '#111B33'/g, "borderBottomColor: '#F1F5F9'"],
  [/borderLeftColor: '#1E293B'/g, "borderLeftColor: '#E2E8F0'"],
  [/borderTopColor: '#131D35'/g, "borderTopColor: '#E2E8F0'"],

  // Text colors
  [/color: '#FFFFFF'/g, (match, offset, str) => {
    // Check preceding key
    const prevText = str.slice(Math.max(0, offset - 60), offset);
    if (prevText.includes('BtnText') || prevText.includes('BadgeText') || prevText.includes('Active') || prevText.includes('rentMainMenuTitle') || prevText.includes('recordPaymentBlueBtnText') || prevText.includes('saveInvoiceBlueBtnText') || prevText.includes('downloadReceiptBtnText') || prevText.includes('avatarInitialsText')) {
      return "color: '#FFFFFF'";
    }
    return "color: '#172033'";
  }],
  [/color: '#F8FAFC'/g, (match, offset, str) => {
    const prevText = str.slice(Math.max(0, offset - 60), offset);
    if (prevText.includes('BadgeText') || prevText.includes('Active')) {
      return "color: '#FFFFFF'";
    }
    return "color: '#172033'";
  }],
  [/color: '#E2E8F0'/g, "color: '#172033'"],
  [/color: '#CBD5E1'/g, "color: '#475569'"],
  [/color: '#94A3B8'/g, "color: '#64748B'"],
  [/color: '#040711'/g, "color: '#FFFFFF'"],
];

for (const [pattern, repl] of replacements) {
  stylesBlock = stylesBlock.replace(pattern, repl);
}

// Ensure specific buttons and badges are accurate
stylesBlock = stylesBlock.replace(
  /rentMainMenuTitle:\s*\{\s*color:\s*'#[0-9a-fA-F]+'/g,
  "rentMainMenuTitle: {\n    color: '#FFFFFF'"
);
stylesBlock = stylesBlock.replace(
  /recordPaymentBlueBtnText:\s*\{\s*color:\s*'#[0-9a-fA-F]+'/g,
  "recordPaymentBlueBtnText: {\n    color: '#FFFFFF'"
);
stylesBlock = stylesBlock.replace(
  /saveInvoiceBlueBtnText:\s*\{\s*color:\s*'#[0-9a-fA-F]+'/g,
  "saveInvoiceBlueBtnText: {\n    color: '#FFFFFF'"
);
stylesBlock = stylesBlock.replace(
  /subMenuTreeTextActive:\s*\{\s*color:\s*'#[0-9a-fA-F]+'/g,
  "subMenuTreeTextActive: {\n    color: '#2563EB'"
);

content = content.slice(0, stylesStart) + stylesBlock;
fs.writeFileSync('src/app/(tabs)/rent.tsx', content, 'utf8');
console.log('rent.tsx updated successfully!');

