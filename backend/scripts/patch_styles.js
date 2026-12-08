const fs = require('fs');

const path = 'frontend/public/styles.css';
let css = fs.readFileSync(path, 'utf8');

// Replace html, body
const oldHtmlBody = /html,\s*body\s*\{[\s\S]*?scrollbar-width:\s*none\s*!important;\s*-ms-overflow-style:\s*none\s*!important;\s*\}/;
const newHtmlBody = `html {
  min-height: 100%;
  height: auto;
  overflow-x: hidden;
}

body {
  width: 100%;
  min-height: 100%;
  height: auto;
  margin: 0;
  padding: 0;
  font-family: 'Plus Jakarta Sans', 'Noto Sans Gujarati', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f1f5f9;
  color: var(--dark-black);
  -webkit-tap-highlight-color: transparent;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}`;

css = css.replace(oldHtmlBody, newHtmlBody);

// Replace .bg-gradient-to-r
css = css.replace('.bg-gradient-to-r { background-image: linear-gradient(to right, var(--primary-blue), var(--light-blue)) !important; }', 
  '.bg-gradient-amrit { background-image: linear-gradient(to right, var(--primary-blue), var(--light-blue)) !important; }\n.bg-gradient-to-r { background-image: linear-gradient(to right, var(--primary-blue), var(--light-blue)); }');

fs.writeFileSync(path, css, 'utf8');

// Also update android-app styles.css
const androidPath = 'android-app/app/src/main/assets/styles.css';
fs.writeFileSync(androidPath, css, 'utf8');

console.log('styles.css successfully patched for both web and android!');
