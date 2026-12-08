// security-correction/patch_stage_c_firestore_rules.js
const fs = require('fs');
const path = require('path');

const rulesPath = path.resolve(__dirname, '../firestore.rules');
let rules = fs.readFileSync(rulesPath, 'utf8');

// 1. Add isProvisioningDistributor helper right after isDistributor
const targetHelper = `    // Helper: Verify caller is an active distributor assigned to distributorId
    function isDistributor(distributorId) {
      let u = getUserData();
      return isAuthenticated() &&
             u.role == 'distributor' &&
             u.status == 'active' &&
             u.distributor_id == distributorId;
    }`;

const newHelpers = `    // Helper: Verify caller is an active distributor assigned to distributorId
    function isDistributor(distributorId) {
      let u = getUserData();
      return isAuthenticated() &&
             u.role == 'distributor' &&
             u.status == 'active' &&
             u.distributor_id == distributorId;
    }

    // Helper: Verify caller is an active or newly provisioning distributor assigned to distributorId
    function isProvisioningDistributor(distributorId) {
      let u = getUserData();
      return isAuthenticated() &&
             u.role == 'distributor' &&
             (u.status == 'active' || u.status == 'provisioning') &&
             u.distributor_id == distributorId;
    }`;

if (rules.includes(targetHelper)) {
  rules = rules.replace(targetHelper, () => newHelpers);
  console.log("✓ Added isProvisioningDistributor helper to firestore.rules");
}

// 2. Update match /users/{userId}
const targetUsersBlock = `    // users: User profiles & role-to-distributor mapping (Private Veronic Architecture)
    match /users/{userId} {
      allow read: if isAuthenticated() && (request.auth.uid == userId || isVeronicAdmin());

      // CREATE: Strictly Veronic platform admin provisioning (No public self-registration)
      allow create: if isVeronicAdmin() &&
                       request.resource.data.role in ['distributor', 'admin', 'veronic_admin'] &&
                       (request.resource.data.role != 'distributor' || 
                        request.resource.data.distributor_id.matches('^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$')) &&
                       request.resource.data.keys().hasAll(['role', 'distributor_id', 'status', 'created_at']);

      // UPDATE: Veronic Admin can update any other user's profile (e.g. suspend/reactivate).
      // Zero Self-Assignment: Any user (including admins) updating their OWN profile CANNOT change role, distributor_id, or status.
      allow update: if (
        (isVeronicAdmin() && request.auth.uid != userId) ||
        (isAuthenticated() && request.auth.uid == userId &&
         areImmutableFieldsUnchanged(['role', 'distributor_id', 'status']))
      );

      allow delete: if false;
    }`;

const newUsersBlock = `    // users: User profiles & role-to-distributor mapping (Private Architecture & Public Self-Registration)
    match /users/{userId} {
      allow read: if isAuthenticated() && (request.auth.uid == userId || isVeronicAdmin());

      // CREATE: Strictly Veronic platform admin provisioning OR Public Self-Registration
      allow create: if (
        // Branch A: Veronic Admin provisions distributor or admin profile
        (isVeronicAdmin() &&
         request.resource.data.role in ['distributor', 'admin', 'veronic_admin'] &&
         (request.resource.data.role != 'distributor' || 
          request.resource.data.distributor_id.matches('^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$') ||
          request.resource.data.distributor_id.matches('^TEN-[A-Za-z0-9_-]+$')) &&
         request.resource.data.keys().hasAll(['role', 'distributor_id', 'status', 'created_at']))
        ||
        // Branch B: Public Self-Registration (Authenticated user creating their OWN distributor profile)
        (isAuthenticated() && request.auth.uid == userId &&
         request.resource.data.role == 'distributor' &&
         request.resource.data.uid == userId &&
         request.resource.data.distributor_id == ('TEN-' + request.auth.uid) &&
         request.resource.data.status in ['provisioning', 'active'] &&
         request.resource.data.keys().hasAll(['role', 'distributor_id', 'status', 'created_at', 'full_name', 'email', 'mobile']))
      );

      // UPDATE: Veronic Admin can update any other user's profile.
      // Zero Self-Assignment: Any user updating their OWN profile CANNOT change role, distributor_id, or uid.
      // Controlled Transition: User can transition status from 'provisioning' to 'active' ONLY when provisioning_status is 'completed'
      allow update: if (
        (isVeronicAdmin() && request.auth.uid != userId) ||
        (isAuthenticated() && request.auth.uid == userId &&
         areImmutableFieldsUnchanged(['role', 'distributor_id', 'uid']) &&
         (
           // Standard Profile Update: status remains unchanged
           areImmutableFieldsUnchanged(['status']) ||
           // Provisioning Completion Transition: provisioning -> active
           (resource.data.status == 'provisioning' &&
            request.resource.data.status == 'active' &&
            request.resource.data.provisioning_status == 'completed')
         ))
      );

      allow delete: if false;
    }`;

if (rules.includes(targetUsersBlock)) {
  rules = rules.replace(targetUsersBlock, () => newUsersBlock);
  console.log("✓ Updated match /users/{userId} for secure public self-registration and controlled activation");
}

// 3. Update match /distributor_customers/{assignmentId}
const targetCustCreate = `      // CREATE: Active distributor initializes customer record OR Veronic Admin provisions default customer
      allow create: if (
        (isVeronicAdmin() && 
         assignmentId == (request.resource.data.distributor_id + '_' + request.resource.data.customer_id) &&
         request.resource.data.distributor_id is string &&
         request.resource.data.customer_id is string) ||
        (isDistributor(request.resource.data.distributor_id) &&`;

const newCustCreate = `      // CREATE: Active or provisioning distributor initializes customer record OR Veronic Admin provisions default customer
      allow create: if (
        (isVeronicAdmin() && 
         assignmentId == (request.resource.data.distributor_id + '_' + request.resource.data.customer_id) &&
         request.resource.data.distributor_id is string &&
         request.resource.data.customer_id is string) ||
        (isProvisioningDistributor(request.resource.data.distributor_id) &&`;

if (rules.includes(targetCustCreate)) {
  rules = rules.replace(targetCustCreate, () => newCustCreate);
  console.log("✓ Updated match /distributor_customers allow create for provisioning distributor");
}

// 4. Update match /distributor_products/{docId}
const targetProdCreate = `      allow create, update: if isDistributor(request.resource.data.distributor_id) &&
                               (request.resource.data.distributor_id == docId ||`;

const newProdCreate = `      allow create, update: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                               (request.resource.data.distributor_id == docId ||`;

if (rules.includes(targetProdCreate)) {
  rules = rules.replace(targetProdCreate, () => newProdCreate);
  console.log("✓ Updated match /distributor_products allow create, update for provisioning distributor");
}

fs.writeFileSync(rulesPath, rules, 'utf8');
console.log("✓ Wrote updated firestore.rules safely without regex token corruption");
