import fs from 'fs';
const cssPath = 'frontend/src/styles/index.css';
let content = fs.readFileSync(cssPath, 'utf8');

// Replacements
content = content.replace(/background: linear-gradient\(180deg, rgba\(255, 255, 255, 0\.06\), rgba\(255, 255, 255, 0\.03\)\);/g, 'background: var(--surface-strong);');

// Global rgba
content = content.replace(/rgba\(255, 255, 255, 0\.0[234]\)/g, 'var(--surface-soft)');
content = content.replace(/rgba\(255, 255, 255, 0\.08\)/g, 'var(--surface-soft)');

content = content.replace(/rgba\(255, 255, 255, 0\.12\)/g, 'rgba(0, 0, 0, 0.03)');

content = content.replace(/background: linear-gradient\(180deg, rgba\(12, 18, 32, 0\.98\), rgba\(8, 14, 26, 0\.98\)\);/g, 'background: var(--surface-strong);');
content = content.replace(/box-shadow: 0 30px 110px rgba\(0, 0, 0, 0\.55\);/g, '');

content = content.replace(/background: rgba\(8, 14, 26, 0\.96\);/g, 'background: var(--surface-strong);');
content = content.replace(/rgba\(15, 24, 40, 0\.72\)/g, 'var(--surface-strong)');
content = content.replace(/inset 0 1px 0 rgba\(255, 255, 255, 0\.12\)/g, 'inset 0 1px 0 rgba(0, 0, 0, 0.05)');

fs.writeFileSync(cssPath, content);
