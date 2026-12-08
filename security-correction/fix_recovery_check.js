// security-correction/fix_recovery_check.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const file = path.resolve(__dirname, '../frontend/public/app.js');
let content = fs.readFileSync(file, 'utf8');

const oldCode = `        // Automatic Recovery for Interrupted Provisioning
        if (uData.status === 'provisioning' || uData.provisioning_status !== 'completed') {
          console.log('[Login Recovery] Resuming interrupted provisioning for:', distId);
          this.showToast('⚠️ એકાઉન્ટ સેટઅપ ફરીથી શરૂ થઈ રહ્યું છે...', 'info', 2000);
          await this.ensureDefaultCustomersForDistributor(distId);
          await this.ensureDefaultProductsForDistributor(distId);
          await db.collection('users').doc(authUser.uid).update({
            status: 'active',
            provisioning_status: 'completed',
            updated_at: new Date().toISOString()
          });
          uData.status = 'active';
          uData.provisioning_status = 'completed';
        }`;

const newCode = `        // Automatic Recovery for Interrupted Provisioning
        if (uData.status === 'provisioning') {
          console.log('[Login Recovery] Resuming interrupted provisioning for:', distId);
          this.showToast('⚠️ એકાઉન્ટ સેટઅપ ફરીથી શરૂ થઈ રહ્યું છે...', 'info', 2000);
          await this.ensureDefaultCustomersForDistributor(distId);
          await this.ensureDefaultProductsForDistributor(distId);
          if (db && typeof db.collection === 'function') {
            const userDocRef = db.collection('users').doc(authUser.uid);
            if (userDocRef && typeof userDocRef.update === 'function') {
              await userDocRef.update({
                status: 'active',
                provisioning_status: 'completed',
                updated_at: new Date().toISOString()
              });
            } else if (userDocRef && typeof userDocRef.set === 'function') {
              await userDocRef.set({ status: 'active', provisioning_status: 'completed' }, { merge: true });
            }
          }
          uData.status = 'active';
          uData.provisioning_status = 'completed';
        }`;

if (content.includes(oldCode)) {
  content = content.replace(oldCode, newCode);
  fs.writeFileSync(file, content, 'utf8');
  console.log('✓ Successfully updated recovery check in frontend/public/app.js');

  const androidFile = path.resolve(__dirname, '../android-app/app/src/main/assets/app.js');
  fs.writeFileSync(androidFile, content, 'utf8');
  console.log('✓ Synchronized to android-app/app/src/main/assets/app.js');

  const h1 = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  const h2 = crypto.createHash('sha256').update(fs.readFileSync(androidFile)).digest('hex');
  console.log(`SHA-256 Match: ${h1 === h2} (${h1.substring(0, 16)}...)`);
} else {
  console.warn('! oldCode pattern not found');
}
