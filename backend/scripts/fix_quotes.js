const fs = require('fs');

function fixSyntax(path) {
  let content = fs.readFileSync(path, 'utf8');
  content = content.replace(
    /const toastMsg = p\.isFavorite[\s\S]*?this\.showToast\(toastMsg, 'info'\);/,
    `const toastMsg = p.isFavorite 
      ? (this.lang === 'en' ? "★ Added '" + p.nameEn + "' to Favorites!" : "★ '" + p.nameGu + "' ફેવરિટમાં ઉમેરાઈ!")
      : (this.lang === 'en' ? "Removed '" + p.nameEn + "' from Favorites" : "'" + p.nameGu + "' ફેવરિટમાંથી હટાવાઈ");
    this.showToast(toastMsg, 'info');`
  );
  fs.writeFileSync(path, content, 'utf8');
  console.log(`Fixed syntax in ${path}`);
}

fixSyntax('frontend/public/app.js');
fixSyntax('android-app/app/src/main/assets/app.js');
