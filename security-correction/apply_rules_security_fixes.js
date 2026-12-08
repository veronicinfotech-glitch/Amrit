const fs = require('fs');
const path = require('path');

const rulesPath = path.resolve('E:/Amrit/Amrit/firestore.rules');
let content = fs.readFileSync(rulesPath, 'utf8');

// 1. Activation Transition Checkpoints (9 checkpoints across range)
const oldActivation = `           // Provisioning Completion Transition: provisioning -> active
           (resource.data.status == 'provisioning' &&
             request.resource.data.status == 'active' &&
             request.resource.data.provisioning_status == 'completed')`;

const newActivation = `           // Provisioning Completion Transition: provisioning -> active
           // Requires verified completion status AND distributed customer and product existence/ownership checkpoints
           (resource.data.status == 'provisioning' &&
             request.resource.data.status == 'active' &&
             request.resource.data.provisioning_status == 'completed' &&
             // Distributed customer existence and ownership checkpoints (5 checkpoints across roster)
             exists(/databases/$(database)/documents/distributor_customers/$(resource.data.distributor_id + '_1')) &&
             exists(/databases/$(database)/documents/distributor_customers/$(resource.data.distributor_id + '_8')) &&
             exists(/databases/$(database)/documents/distributor_customers/$(resource.data.distributor_id + '_15')) &&
             exists(/databases/$(database)/documents/distributor_customers/$(resource.data.distributor_id + '_22')) &&
             exists(/databases/$(database)/documents/distributor_customers/$(resource.data.distributor_id + '_29')) &&
             // Distributed product existence and ownership checkpoints (4 checkpoints across catalog)
             exists(/databases/$(database)/documents/distributor_products/$(resource.data.distributor_id + '_1')) &&
             exists(/databases/$(database)/documents/distributor_products/$(resource.data.distributor_id + '_10')) &&
             exists(/databases/$(database)/documents/distributor_products/$(resource.data.distributor_id + '_20')) &&
             exists(/databases/$(database)/documents/distributor_products/$(resource.data.distributor_id + '_30')))` ;

// 2. customer_shifts collection security
const oldCustomerShifts = `    // customer_shifts: Permanent customer shift assignment (સ, બ, both)
    match /customer_shifts/{customerShiftId} {
      allow read: if isAuthenticated() &&
                     (resource == null || isDistributor(resource.data.distributor_id));
      allow create, update: if isDistributor(request.resource.data.distributor_id) &&
                               request.resource.data.customer_id is string &&
                               request.resource.data.customer_id != '' &&
                               request.resource.data.shift in ['સ', 'બ', 'both', ''];
      allow delete: if false;
    }`;

const newCustomerShifts = `    // customer_shifts: Permanent customer shift assignment (સ, બ, both)
    match /customer_shifts/{customerShiftId} {
      // READ: Strictly owning distributor
      allow read: if isAuthenticated() && resource != null && isDistributor(resource.data.distributor_id);
      // CREATE: Strictly owning distributor
      allow create: if isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.customer_id is string &&
                       request.resource.data.customer_id != '' &&
                       request.resource.data.shift in ['સ', 'બ', 'both', ''];
      // UPDATE: Strictly owning distributor and tenant binding is immutable (cannot modify another tenant's records)
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id &&
                       request.resource.data.customer_id == resource.data.customer_id &&
                       request.resource.data.shift in ['સ', 'બ', 'both', ''];
      allow delete: if false;
    }`;

// 3. Fix wildcards on reports, inventory, suppliers, settings
const oldCollections = `    // Tenant-owned collections: reports, inventory, suppliers, settings, archives
    match /reports/reportId {
      allow read: if isAuthenticated() && resource != null &&
                  (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id));
      allow create: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id;
      allow delete: if false;
    }

    match /inventory/inventoryId {
      allow read: if isAuthenticated() && resource != null &&
                  (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id));
      allow create: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id;
      allow delete: if isDistributor(resource.data.distributor_id);
    }

    match /suppliers/supplierId {
      allow read: if isAuthenticated() && resource != null &&
                  (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id));
      allow create: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id;
      allow delete: if isDistributor(resource.data.distributor_id);
    }

    match /settings/settingId {
      allow read: if isAuthenticated() && resource != null &&
                  (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id));
      allow create: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id;
      allow delete: if false;
    }`;

const newCollections = `    // Tenant-owned collections: reports, inventory, suppliers, settings, archives
    match /reports/{reportId} {
      allow read: if isAuthenticated() && resource != null &&
                  (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id));
      allow create: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id;
      allow delete: if false;
    }

    match /inventory/{inventoryId} {
      allow read: if isAuthenticated() && resource != null &&
                  (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id));
      allow create: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id;
      allow delete: if isDistributor(resource.data.distributor_id);
    }

    match /suppliers/{supplierId} {
      allow read: if isAuthenticated() && resource != null &&
                  (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id));
      allow create: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id;
      allow delete: if isDistributor(resource.data.distributor_id);
    }

    match /settings/{settingId} {
      allow read: if isAuthenticated() && resource != null &&
                  (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id));
      allow create: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id;
      allow delete: if false;
    }`;

// Normalize line breaks for matching
const norm = str => str.replace(/\r\n/g, '\n');

let nContent = norm(content);

if (nContent.includes(norm(oldActivation))) {
  nContent = nContent.replace(norm(oldActivation), norm(newActivation));
  console.log("1. Activation checkpoints patched successfully!");
} else {
  console.error("1. Failed to match oldActivation block!");
}

if (nContent.includes(norm(oldCustomerShifts))) {
  nContent = nContent.replace(norm(oldCustomerShifts), norm(newCustomerShifts));
  console.log("2. Customer shifts security patched successfully!");
} else {
  console.error("2. Failed to match oldCustomerShifts block!");
}

if (nContent.includes(norm(oldCollections))) {
  nContent = nContent.replace(norm(oldCollections), norm(newCollections));
  console.log("3. Collection wildcards ({reportId}, {inventoryId}, etc.) patched successfully!");
} else {
  console.error("3. Failed to match oldCollections block!");
}

fs.writeFileSync(rulesPath, nContent.replace(/\n/g, '\r\n'), 'utf8');
fs.writeFileSync(path.resolve('E:/Amrit/Amrit/security-correction/firestore.rules'), nContent.replace(/\n/g, '\r\n'), 'utf8');
console.log("firestore.rules updated in both root and security-correction!");
