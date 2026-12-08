const fs = require('fs');
const path = require('path');

const stylesPath = path.join(__dirname, '../../frontend/public/styles.css');
let css = fs.readFileSync(stylesPath, 'utf8');

const target = `.text-\\[10px\\] { font-size: 10px !important; }`;
const replacement = `/* High-Readability Large Typography Scale */
.text-\\[8\\.5px\\] { font-size: 11.5px !important; }
.text-\\[9\\.5px\\] { font-size: 12.5px !important; }
.text-\\[10px\\] { font-size: 13.5px !important; }
.text-\\[10\\.5px\\] { font-size: 14px !important; }
.text-\\[11px\\] { font-size: 14.5px !important; }
.text-xs { font-size: 0.95rem !important; line-height: 1.35rem !important; }
.text-sm { font-size: 1.08rem !important; line-height: 1.5rem !important; }
.text-base { font-size: 1.22rem !important; line-height: 1.7rem !important; }
.text-lg { font-size: 1.38rem !important; line-height: 1.85rem !important; }
.text-xl { font-size: 1.6rem !important; line-height: 2.1rem !important; }
.text-2xl { font-size: 1.95rem !important; line-height: 2.35rem !important; }
.text-3xl { font-size: 2.35rem !important; line-height: 2.75rem !important; }
.text-4xl { font-size: 2.85rem !important; line-height: 3.25rem !important; }

/* Large Touch Target and Readability Overrides */
input, select, textarea {
  font-size: 16px !important;
}

.text-\\[10px\\]_old { font-size: 10px !important; }`;

if (css.includes(target)) {
  css = css.replace(target, replacement);
  fs.writeFileSync(stylesPath, css);
  console.log('✅ Successfully updated frontend/public/styles.css font sizes!');
} else {
  console.log('Target not found in styles.css');
}
