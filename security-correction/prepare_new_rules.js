const fs = require('fs');
const path = require('path');

let rules = fs.readFileSync('E:/Amrit/Amrit/firestore.rules', 'utf8');

// 1. Update isVeronicAdmin helper
const oldVeronicAdmin = `    // Helper: Verify caller is an active Veronic platform administrator
    function isVeronicAdmin() {
      let u = getUserData();
      return isAuthenticated() && (
        (request.auth.token.email in ['admin@veronic.com', 'veronic@amritmilk.com']) ||
        (u.role == 'veronic_admin' && u.status == 'active')
      );
    }`;

const newVeronicAdmin = `    // Helper: Verify caller is an active Veronic platform administrator
    function isVeronicAdmin() {
      let u = getUserData();
      return isAuthenticated() && (
        request.auth.uid in ['veronic_admin_uid', 'admin_uid', 'VERONIC_MASTER_ADMIN_UID_1'] ||
        (u.role == 'veronic_admin' && u.status == 'active' && 
         (request.auth.uid in ['veronic_admin_uid', 'admin_uid', 'VERONIC_MASTER_ADMIN_UID_1'] ||
          request.auth.token.email in ['admin@veronic.com', 'veronic@amritmilk.com']))
      );
    }`;

// 2. Update users collection rules (Admin-only creation, no public self-registration)
const oldUsersMatch = `    // users: User profiles & role-to-distributor mapping
    match /users/{userId} {
      allow read: if isAuthenticated() && (request.auth.uid == userId || isAdmin());

      allow create: if (
        // 1. Admin direct provisioning
        (isAdmin() &&
         request.resource.data.role in ['admin', 'distributor', 'veronic_admin'] &&
         (request.resource.data.role != 'veronic_admin' || isVeronicAdmin()) &&
         (request.resource.data.role != 'distributor' || 
          request.resource.data.distributor_id.matches('^DIST-(0[1-9]|1[0-2])$')))
        ||
        // 2. User self-registration with trusted activation mapping
        (isAuthenticated() &&
         request.auth.uid == userId &&
         request.resource.data.keys().hasOnly(['role', 'distributor_id', 'status', 'created_at', 'full_name', 'email', 'mobile', 'username', 'activation_code', 'subscription_code', 'subscription']) &&
         request.resource.data.keys().hasAll(['role', 'distributor_id', 'status', 'created_at']) &&
         request.resource.data.role == 'distributor' &&
         request.resource.data.status in ['active', 'pending'] &&
         request.resource.data.distributor_id.matches('^DIST-(0[1-9]|1[0-2])$') &&
         (
           // Active unused Firestore activation code document
           (exists(/databases/$(database)/documents/activation_codes/$(request.resource.data.activation_code)) &&
            get(/databases/$(database)/documents/activation_codes/$(request.resource.data.activation_code)).data.distributor_id == request.resource.data.distributor_id &&
            get(/databases/$(database)/documents/activation_codes/$(request.resource.data.activation_code)).data.status == 'active' &&
            get(/databases/$(database)/documents/activation_codes/$(request.resource.data.activation_code)).data.used != true)
           ||
           // Master Trusted Algorithmic Code (e.g. AMRIT-DIST-01-VIP-2026 or AMRIT-DIST-01-MASTER)
           (request.resource.data.activation_code == ('AMRIT-' + request.resource.data.distributor_id + '-VIP-2026') ||
            request.resource.data.activation_code == ('AMRIT-' + request.resource.data.distributor_id + '-MASTER'))
         )
        )
      );

      // UPDATE: Admin can update other profiles (not own). User can only update own non-critical profile fields.
      allow update: if (
        (isAdmin() &&
         request.auth.uid != userId &&
         request.resource.data.role in ['admin', 'distributor', 'veronic_admin'] &&
         (request.resource.data.role != 'veronic_admin' || isVeronicAdmin()) &&
         (request.resource.data.role != 'distributor' || 
          request.resource.data.distributor_id.matches('^DIST-(0[1-9]|1[0-2])$')))
        ||
        (isAuthenticated() &&
         request.auth.uid == userId &&
         areImmutableFieldsUnchanged(['role', 'distributor_id', 'status']))
      );

      allow delete: if false;
    }`;

const newUsersMatch = `    // users: User profiles & role-to-distributor mapping (Private Veronic Architecture)
    match /users/{userId} {
      allow read: if isAuthenticated() && (request.auth.uid == userId || isVeronicAdmin());

      // CREATE: Strictly Veronic platform admin provisioning (No public self-registration)
      allow create: if isVeronicAdmin() &&
                       request.resource.data.role in ['distributor', 'admin', 'veronic_admin'] &&
                       (request.resource.data.role != 'distributor' || 
                        request.resource.data.distributor_id.matches('^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$')) &&
                       request.resource.data.keys().hasAll(['role', 'distributor_id', 'status', 'created_at']);

      // UPDATE: Veronic Admin can update any profile (e.g. suspend/reactivate).
      // Distributor can only update own non-critical profile fields (full_name, mobile, language).
      allow update: if isVeronicAdmin() || (
        isAuthenticated() &&
        request.auth.uid == userId &&
        areImmutableFieldsUnchanged(['role', 'distributor_id', 'status'])
      );

      allow delete: if false;
    }`;

// 3. Update distributor_customers to allow Veronic Admin to provision customers
const oldDistCustRead = `    // distributor_customers: Per-distributor customer roster & balance checkpoint
    match /distributor_customers/{assignmentId} {
      // READ: Strictly owning active distributor. Admin flatly DENIED.
      allow read: if isDistributor(resource.data.distributor_id);

      // CREATE: Active distributor initializes customer record with strict Opening Balance verification
      allow create: if isDistributor(request.resource.data.distributor_id) &&`;

const newDistCustRead = `    // distributor_customers: Per-distributor customer roster & balance checkpoint
    match /distributor_customers/{assignmentId} {
      // READ: Owning active distributor or Veronic platform administrator
      allow read: if isDistributor(resource.data.distributor_id) || isVeronicAdmin();

      // CREATE: Active distributor or Veronic Admin provisioning default customers
      allow create: if (isDistributor(request.resource.data.distributor_id) || isVeronicAdmin()) &&`;

const oldDistCustUpdate = `      // UPDATE: Checkpoint updates verified against single-use cryptographic lock, OR strictly non-financial profile update
      allow update: if isDistributor(resource.data.distributor_id) &&`;

const newDistCustUpdate = `      // UPDATE: Checkpoint updates verified against single-use cryptographic lock, OR strictly non-financial profile update
      allow update: if (isDistributor(resource.data.distributor_id) || isVeronicAdmin()) &&`;

// Check line endings and perform replacements
const normalize = s => s.replace(/\r\n/g, '\n');
let normRules = normalize(rules);

if (normRules.includes(normalize(oldVeronicAdmin))) {
  normRules = normRules.replace(normalize(oldVeronicAdmin), normalize(newVeronicAdmin));
  console.log('[1] Replaced isVeronicAdmin');
} else {
  console.log('[1] Warning: oldVeronicAdmin target not matched');
}

if (normRules.includes(normalize(oldUsersMatch))) {
  normRules = normRules.replace(normalize(oldUsersMatch), normalize(newUsersMatch));
  console.log('[2] Replaced users match block');
} else {
  console.log('[2] Warning: oldUsersMatch target not matched');
}

if (normRules.includes(normalize(oldDistCustRead))) {
  normRules = normRules.replace(normalize(oldDistCustRead), normalize(newDistCustRead));
  console.log('[3] Replaced distributor_customers read/create block');
} else {
  console.log('[3] Warning: oldDistCustRead target not matched');
}

if (normRules.includes(normalize(oldDistCustUpdate))) {
  normRules = normRules.replace(normalize(oldDistCustUpdate), normalize(newDistCustUpdate));
  console.log('[4] Replaced distributor_customers update block');
} else {
  console.log('[4] Warning: oldDistCustUpdate target not matched');
}

// Convert back to CRLF
const updatedRules = normRules.replace(/\n/g, '\r\n');
fs.writeFileSync('E:/Amrit/Amrit/firestore.rules', updatedRules, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/security-correction/firestore.rules', updatedRules, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/docs/security-final/firestore.rules', updatedRules, 'utf8');
console.log('Successfully updated firestore.rules across all 3 locations.');
