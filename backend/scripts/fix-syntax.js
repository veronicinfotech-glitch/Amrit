const fs = require('fs');

['frontend/public/app.js', 'android-app/app/src/main/assets/app.js'].forEach(filePath => {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);
  const idx = lines.findIndex(l => l.includes('if (this.membersCache && this.membersCache.length > 0)'));
  if (idx !== -1) {
    lines.splice(idx, 7,
      '    if (this.membersCache && this.membersCache.length > 0) {',
      '      this.orderState.selectedMemberId = String(this.membersCache[0].id);',
      '    } else {',
      '      this.orderState.selectedMemberId = "";',
      '    }',
      '  }'
    );
    fs.writeFileSync(filePath, lines.join('\r\n'));
    console.log('Fixed:', filePath);
  }
});
