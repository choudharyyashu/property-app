const fs = require('fs');

let content = fs.readFileSync('src/app/(tabs)/properties.tsx', 'utf8');

// 1. Fix the 3 KPI cards (lines 2810-2900)
content = content.replace(
  /backgroundColor:\s*'#090F1E',\s*borderWidth:\s*1,\s*borderColor:\s*'#15203B',\s*borderRadius:\s*10,\s*padding:\s*11,/g,
  "backgroundColor: '#FFFFFF',\n                      borderWidth: 1,\n                      borderColor: '#E2E8F0',\n                      borderRadius: 10,\n                      padding: 11,\n                      shadowColor: '#000',\n                      shadowOffset: { width: 0, height: 2 },\n                      shadowOpacity: 0.04,\n                      shadowRadius: 4,\n                      elevation: 2,"
);

// 2. Fix text in KPI cards
content = content.replace(
  /color:\s*'#F8FAFC',\s*fontSize:\s*15,\s*fontWeight:\s*'800',\s*marginTop:\s*4,/g,
  "color: '#172033',\n                        fontSize: 15,\n                        fontWeight: '800',\n                        marginTop: 4,"
);

// 3. Fix Past Billing section (lines 1745-1845)
content = content.replace(
  /backgroundColor:\s*'#040711',\s*borderRadius:\s*8,\s*borderWidth:\s*1,\s*borderColor:\s*'#1E293B'/g,
  "backgroundColor: '#F8FAFC',\n                                    borderRadius: 8,\n                                    borderWidth: 1,\n                                    borderColor: '#E2E8F0'"
);
content = content.replace(
  /borderTopColor:\s*'#0F172A'/g,
  "borderTopColor: '#E2E8F0'"
);
content = content.replace(
  /:\s*'#090F1E';/g,
  ": '#FFFFFF';"
);
content = content.replace(
  /:\s*'#1E293B';/g,
  ": '#E2E8F0';"
);

// 4. Fix Quick Assign / Quick Status modals
content = content.replace(
  /:\s*'#040711',\s*borderWidth:\s*1,\s*borderColor:\s*isCurrent\s*\?\s*st\.color\s*:\s*'#1E293B'/g,
  ": '#F8FAFC',\n                      borderWidth: 1,\n                      borderColor: isCurrent ? st.color : '#E2E8F0'"
);
content = content.replace(
  /backgroundColor:\s*'#040711',\s*borderWidth:\s*1,\s*borderColor:\s*'#1E293B'/g,
  "backgroundColor: '#F8FAFC',\n                    borderWidth: 1,\n                    borderColor: '#E2E8F0'"
);
content = content.replace(
  /color:\s*'#040711',\s*fontSize:\s*11,\s*fontWeight:\s*'800'/g,
  "color: '#FFFFFF',\n                        fontSize: 11,\n                        fontWeight: '800'"
);

// 5. Fix remaining dark backgrounds in properties styles
content = content.replace(/backgroundColor:\s*'#111E3B'/g, "backgroundColor: '#EFF6FF'");
content = content.replace(/backgroundColor:\s*'#131D35'/g, "backgroundColor: '#F8FAFC'");
content = content.replace(/backgroundColor:\s*'#111A2E'/g, "backgroundColor: '#F8FAFC'");
content = content.replace(/backgroundColor:\s*'#1E293B'/g, "backgroundColor: '#F8FAFC'");
content = content.replace(/borderBottomColor:\s*'#15203B'/g, "borderBottomColor: '#E2E8F0'");
content = content.replace(/borderBottomColor:\s*'#111A2E'/g, "borderBottomColor: '#E2E8F0'");

// 6. Fix Chevron icons and remaining #040711
content = content.replace(/color="#040711"/g, 'color="#FFFFFF"');

fs.writeFileSync('src/app/(tabs)/properties.tsx', content, 'utf8');
console.log('Fixed remaining inline dark styles in properties.tsx!');

