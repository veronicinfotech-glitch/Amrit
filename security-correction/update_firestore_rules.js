const fs = require('fs');
const path = require('path');

const rulesPath = path.resolve('E:/Amrit/Amrit/firestore.rules');
let content = fs.readFileSync(rulesPath, 'utf8');

// 1. Remove distributor_visits match block
const vStart = content.indexOf('match /distributor_visits/{visitId}');
if (vStart !== -1) {
  const pStart = content.indexOf('// distributor_products:', vStart);
  if (pStart !== -1) {
    const prevComment = content.lastIndexOf('// distributor_visits:', vStart);
    const cutStart = prevComment !== -1 ? prevComment : vStart;
    
    const newCollections = `// Tenant-owned collections: reports, inventory, suppliers, settings, archives
    match /reports/{reportId} {
      allow read: if isAuthenticated() && (
        (resource != null && (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id))) ||
        (resource == null && (isDistributor(getUserData().distributor_id) || isProvisioningDistributor(getUserData().distributor_id)))
      );
      allow create: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id;
      allow delete: if false;
    }

    match /inventory/{inventoryId} {
      allow read: if isAuthenticated() && (
        (resource != null && (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id))) ||
        (resource == null && (isDistributor(getUserData().distributor_id) || isProvisioningDistributor(getUserData().distributor_id)))
      );
      allow create: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id;
      allow delete: if isDistributor(resource.data.distributor_id);
    }

    match /suppliers/{supplierId} {
      allow read: if isAuthenticated() && (
        (resource != null && (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id))) ||
        (resource == null && (isDistributor(getUserData().distributor_id) || isProvisioningDistributor(getUserData().distributor_id)))
      );
      allow create: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id;
      allow delete: if isDistributor(resource.data.distributor_id);
    }

    match /settings/{settingId} {
      allow read: if isAuthenticated() && (
        (resource != null && (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id))) ||
        (resource == null && (isDistributor(getUserData().distributor_id) || isProvisioningDistributor(getUserData().distributor_id)))
      );
      allow create: if (isDistributor(request.resource.data.distributor_id) || isProvisioningDistributor(request.resource.data.distributor_id)) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update: if isDistributor(resource.data.distributor_id) &&
                       isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == resource.data.distributor_id;
      allow delete: if false;
    }

    match /archives/{archiveId} {
      allow read: if isAuthenticated() && isDistributor(resource.data.distributor_id);
      allow create: if isDistributor(request.resource.data.distributor_id) &&
                       request.resource.data.distributor_id == getUserData().distributor_id;
      allow update, delete: if false;
    }

    `;

    content = content.substring(0, cutStart) + newCollections + content.substring(pStart);
    console.log('Removed distributor_visits and added tenant collections (reports, inventory, suppliers, settings, archives)');
  }
}

// 2. Add subcollection match for users/{userId}/reports/{reportId}
const userReportsTarget = `      allow delete: if false;
    }

    // distributors: Operational distributor directory (non-financial)`;

const userReportsReplacement = `      allow delete: if false;

      // Nested reports subcollection
      match /reports/{reportId} {
        allow read, write: if isAuthenticated() && (request.auth.uid == userId);
      }
    }

    // distributors: Operational distributor directory (non-financial)`;

if (content.includes(userReportsTarget)) {
  content = content.replace(userReportsTarget, userReportsReplacement);
  console.log('Added nested reports subcollection rule under users/{userId}');
}

fs.writeFileSync(rulesPath, content, 'utf8');
console.log('Updated firestore.rules successfully');
