const fs = require('fs');
let content = fs.readFileSync('frontend/public/app.js', 'utf8');

content = content.replace(
  `}

    // End of render: ensure navigation is refreshed
    this.updateBottomNav(); else if (this.currentScreen === 'view-orders') {`,
  `} else if (this.currentScreen === 'view-orders') {`
);

fs.writeFileSync('frontend/public/app.js', content, 'utf8');
console.log('Fixed render() syntax');
