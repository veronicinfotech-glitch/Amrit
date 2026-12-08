const fs = require('fs');

['frontend/public/app.js', 'android-app/app/src/main/assets/app.js'].forEach(p => {
  let content = fs.readFileSync(p, 'utf8');
  content = content.replace(
    /handleEditMemberSubmit\(id\) \{[\s\S]*?this\.showToast\('કસ્ટમર વિગત અપડેટ થઈ ગઈ!', 'success'\);/,
    `handleEditMemberSubmit(id) {
    const m = this.membersCache.find(x => x.id === id);
    if (!m) return;
    m.full_name = document.getElementById('edit-mem-name')?.value || m.full_name;
    m.mobile = document.getElementById('edit-mem-mobile')?.value || m.mobile;
    m.village = document.getElementById('edit-mem-village')?.value || m.village;
    m.bank_name = document.getElementById('edit-mem-bank')?.value || m.bank_name;
    m.bank_account_no = document.getElementById('edit-mem-ac')?.value || m.bank_account_no;
    this.saveMembersToStorage();
    this.showToast(this.lang === 'en' ? 'Customer updated successfully!' : 'કસ્ટમર વિગત અપડેટ થઈ ગઈ!', 'success');`
  );
  fs.writeFileSync(p, content, 'utf8');
  console.log('Updated ' + p);
});
