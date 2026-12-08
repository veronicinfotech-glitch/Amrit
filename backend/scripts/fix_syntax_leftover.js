const fs = require('fs');
let content = fs.readFileSync('frontend/public/app.js', 'utf8');

content = content.replace(
`    setTimeout(() => {
      try {
        printFrame.contentWindow.focus();
        printFrame.contentWindow.print();
      } catch (err) {
        console.warn('Print error:', err);
      }
    }, 250);
  }, 2500);
  }`,
`    setTimeout(() => {
      try {
        printFrame.contentWindow.focus();
        printFrame.contentWindow.print();
      } catch (err) {
        console.warn('Print error:', err);
      }
    }, 250);
  }`
);

fs.writeFileSync('frontend/public/app.js', content, 'utf8');
console.log('Fixed syntax leftover');
