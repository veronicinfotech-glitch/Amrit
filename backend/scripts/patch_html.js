const fs = require('fs');

function patchHtmlFile(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');

  // Replace top brand title with strictly AMRIT
  html = html.replace(
    /<h1 class="text-sm sm:text-base font-black tracking-tight text-white leading-tight">અમૃત મિલ્ક \(Amrit Milk\)<\/h1>/g,
    '<h1 class="text-base sm:text-lg font-black tracking-wider text-white leading-tight">AMRIT</h1>'
  );

  html = html.replace(
    /<h1 class="text-sm sm:text-base font-black tracking-tight text-white leading-tight">.*?<\/h1>/g,
    '<h1 class="text-base sm:text-lg font-black tracking-wider text-white leading-tight">AMRIT</h1>'
  );

  // Ensure main viewport allows smooth touch scrolling
  html = html.replace(
    /<main id="app-viewport" class="flex-1 p-4 overflow-y-auto">/g,
    '<main id="app-viewport" class="flex-1 p-4 overflow-y-auto" style="-webkit-overflow-scrolling: touch;">'
  );

  fs.writeFileSync(filePath, html, 'utf8');
  console.log(`Patched ${filePath}`);
}

patchHtmlFile('frontend/public/index.html');
patchHtmlFile('android-app/app/src/main/assets/index.html');
