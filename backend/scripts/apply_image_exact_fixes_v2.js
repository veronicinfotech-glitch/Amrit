const fs = require('fs');

function applyFixes(filePath) {
  let code = fs.readFileSync(filePath, 'utf8');
  let original = code;

  // 1. Payment modal form: add novalidate to prevent native browser step validation popups
  code = code.replace(
    /form\s+onsubmit="event\.preventDefault\(\);\s*app\.handlePaymentSubmit\(\$\{m\.id\},\s*'\$\{isJama \? 'jama' : 'baki'\}'\);"/g,
    'form novalidate onsubmit="event.preventDefault(); app.handlePaymentSubmit(${m.id}, \'${isJama ? \'jama\' : \'baki\'}\');"'
  );

  // 2. pay-amt-input: change step="0.5" to step="any"
  code = code.replace(
    /id="pay-amt-input"\s+step="0\.5"\s+min="0\.01"/g,
    'id="pay-amt-input" step="any" min="0.01"'
  );

  // 3. order-jama-input: change step="1" to step="any"
  code = code.replace(
    /id="order-jama-input"\s+data-user-edited="false"\s+value="0\.00"\s+step="1"\s+min="0"/g,
    'id="order-jama-input" data-user-edited="false" value="0.00" step="any" min="0"'
  );

  // 4. Product add/edit rates step="any"
  code = code.replace(/id="new-prod-rate"\s+step="0\.5"/g, 'id="new-prod-rate" step="any"');
  code = code.replace(/id="edit-prod-rate"\s+step="0\.5"/g, 'id="edit-prod-rate" step="any"');

  // 5. Ensure Product Card has clean golden/amber border and exact Image 2 text layout
  const oldProductCardRegex = /wrapper\.innerHTML = filtered\.map\(\(p, idx\) => \{[\s\S]*?return `\s*<div id="product-card-\$\{p\.id\}" class="[\s\S]*?`\s*;\s*\}\)\.join\(''\);/;

  const newProductCardCode = `wrapper.innerHTML = filtered.map((p, idx) => {
      const isFav = !!p.isFavorite;
      return \`
        <div id="product-card-\${p.id}" class="\${p.is_active === false ? 'bg-slate-50 border-2 border-slate-200 opacity-60 shadow-xs' : 'bg-white border-2 border-amber-300 shadow-xs'} rounded-2xl p-2.5 sm:p-3 transition hover:border-[#0860BC] relative">
          
          <!-- Compact Top Row: Product Image, Code, Title & Active Toggle Switch -->
          <div class="flex items-center justify-between gap-2.5 pb-2 border-b border-slate-100">
            <div class="flex items-center space-x-2.5 min-w-0">
              <div class="w-12 h-12 rounded-xl bg-white border border-slate-200 p-0.5 flex items-center justify-center flex-shrink-0 shadow-2xs overflow-hidden">
                <img src="\${p.image || 'images/pro1.jpeg'}" alt="\${p.nameGu}" class="w-full h-full object-contain pointer-events-none" onerror="this.src='images/logo.png'">
              </div>
              <div class="min-w-0">
                <div class="flex items-center space-x-1.5 flex-wrap">
                  <span class="px-1.5 py-0.5 rounded-md bg-slate-800 text-white font-mono text-[10px] font-bold tracking-wider">
                    #\${p.id} \${p.code}
                  </span>
                  <span class="px-1.5 py-0.5 rounded-md bg-sky-100 text-[#0860BC] text-[10px] font-bold">
                    \${this.lang === 'en' ? 'Base Qty:' : 'બેઝ જથ્થો:'} \${this.getProductBaseQty(p)}
                  </span>
                </div>
                <h4 class="font-black text-slate-900 text-xs sm:text-sm mt-1 leading-snug truncate">
                  \${this.getProductName(p)}
                </h4>
              </div>
            </div>

            <!-- Compact Product Active Toggle Switch (ON / OFF) -->
            <div class="flex flex-col items-end flex-shrink-0 space-y-0.5">
              <button type="button" role="switch" aria-checked="\${p.is_active !== false}" onclick="event.stopPropagation(); app.toggleGlobalProductActive(\${p.id})" class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none \${p.is_active !== false ? 'bg-emerald-500' : 'bg-slate-300'}" title="\${p.is_active !== false ? 'Product ON' : 'Product OFF'}">
                <span class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out \${p.is_active !== false ? 'translate-x-5' : 'translate-x-0'} flex items-center justify-center text-[9px] font-black \${p.is_active !== false ? 'text-emerald-600' : 'text-slate-400'}">
                  \${p.is_active !== false ? '✓' : '✕'}
                </span>
              </button>
              <span class="text-[9px] font-black \${p.is_active !== false ? 'text-emerald-600' : 'text-slate-400'}">\${p.is_active !== false ? 'ON' : 'OFF'}</span>
            </div>
          </div>

          <!-- Product Pricing Text Layout (Exact 2nd Image Layout - No Boxes) -->
          <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
            <div class="space-y-1 flex-1">
              <div class="flex items-center justify-between">
                <span class="text-[#E11D48] font-bold text-xs sm:text-[13px] tracking-wide">Qty :\${p.qty || p.baseQuantity || 24}</span>
                <span class="text-slate-800 font-bold text-xs sm:text-[13px]">₹ \${Number(p.mrp || p.rate || 0).toFixed(Number(p.mrp || p.rate || 0) % 1 === 0 ? 0 : 2)} (MRP)</span>
              </div>
              <div class="flex items-center justify-between text-slate-600 font-medium text-xs sm:text-[12px]">
                <span>₹ \${Number(p.ada || 0).toFixed(2)} (ADA)</span>
                <span>₹ \${Number(p.retailer || 0).toFixed(2)} (Retailer)</span>
              </div>
            </div>

            <div class="pl-2 flex-shrink-0">
              <button onclick="app.openEditProductModal(\${p.id})" class="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-2xs active:scale-95 transition flex items-center space-x-1 cursor-pointer" title="\${this.lang === 'en' ? 'Edit' : 'સુધારો'}">
                <span>✏️</span>
                <span>\${this.lang === 'en' ? 'Edit' : 'સુધારો'}</span>
              </button>
            </div>
          </div>

        </div>
      \`;
    }).join('');`;

  if (oldProductCardRegex.test(code)) {
    code = code.replace(oldProductCardRegex, newProductCardCode);
    console.log('Product card template updated in: ' + filePath);
  } else {
    console.log('Product card template regex did not match, checking if already updated...');
  }

  if (code !== original) {
    fs.writeFileSync(filePath, code, 'utf8');
    console.log('Successfully saved changes to: ' + filePath);
  } else {
    console.log('File unchanged: ' + filePath);
  }
}

applyFixes('frontend/public/app.js');
applyFixes('android-app/app/src/main/assets/app.js');
