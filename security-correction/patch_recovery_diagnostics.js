const fs = require('fs');
const path = require('path');

const appFile = path.resolve('E:/Amrit/Amrit/frontend/public/app.js');
let content = fs.readFileSync(appFile, 'utf8');

const rStart = content.indexOf('async resumeDistributorProvisioning(');
const rEnd = content.indexOf('// Case D: Inconsistent Profile', rStart);

if (rStart !== -1 && rEnd !== -1) {
  const target = content.substring(rStart, rEnd);
  const replacement = `async resumeDistributorProvisioning(authUser, existingProfile = null, db = null) {
    if (!authUser || !authUser.uid) {
      throw new Error('Authenticated user required for provisioning recovery.');
    }
    const firestore = db || (typeof window !== 'undefined' && window.firebase && window.firebase.firestore ? window.firebase.firestore() : null);
    if (!firestore) throw new Error('Firestore service unavailable.');

    const uid = authUser.uid;
    const expectedDistId = 'TEN-' + uid;

    // Case C: Auth exists but profile is missing
    if (!existingProfile) {
      console.log('[Recovery Case C] Auth exists but profile missing. Creating profile in provisioning status...');
      const newProfile = {
        uid: uid,
        email: authUser.email || '',
        username: (authUser.email || '').split('@')[0],
        full_name: authUser.displayName || 'ડિસ્ટ્રિબ્યુટર',
        business_name: authUser.displayName || 'ડિસ્ટ્રિબ્યુટર',
        mobile: authUser.phoneNumber || '',
        role: 'distributor',
        distributor_id: expectedDistId,
        status: 'provisioning',
        provisioning_status: 'profile_recovered',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      try {
        await firestore.collection('users').doc(uid).set(newProfile);
      } catch (profErr) {
        throw this.recordRegistrationDiagnostic('REG_PROFILE_CREATE', profErr, \`users/\${uid}\`, uid, expectedDistId, 'set');
      }
      existingProfile = newProfile;
    }

    `;
  content = content.replace(target, replacement);
  console.log('Updated Case C in resumeDistributorProvisioning with diagnostics');
}

// Update activation step in resumeDistributorProvisioning
const actTarget = `    await firestore.collection('users').doc(uid).update({
      status: 'active',
      provisioning_status: 'completed',
      provisioned_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });`;

const actReplacement = `    try {
      await firestore.collection('users').doc(uid).update({
        status: 'active',
        provisioning_status: 'completed',
        provisioned_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    } catch (actErr) {
      throw this.recordRegistrationDiagnostic('REG_PROFILE_ACTIVATE', actErr, \`users/\${uid}\`, uid, distId, 'update');
    }`;

if (content.includes(actTarget)) {
  content = content.replace(actTarget, actReplacement);
  console.log('Updated activation step in resumeDistributorProvisioning with diagnostics');
}

fs.writeFileSync(appFile, content, 'utf8');
fs.copyFileSync(appFile, path.resolve('E:/Amrit/Amrit/android-app/app/src/main/assets/app.js'));
console.log('Saved app.js and copied to android assets');
