const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const files = [
  'E:/Amrit/Amrit/firestore.rules',
  'E:/Amrit/Amrit/security-correction/firestore.rules',
  'E:/Amrit/Amrit/docs/security-final/firestore.rules'
];

const oldBlock = `    // distributor_products: Distributor-isolated product catalog, packet size & pricing overrides
    match /distributor_products/{docId} {
      // Read: Allowed if caller is the owning distributor or admin
      allow read: if isAuthenticated() &&
                     (isDistributor(docId) ||
                      (request.auth != null && docId.startsWith(getUserData().distributor_id + '_')) ||
                      (resource != null && isDistributor(resource.data.distributor_id)) ||
                      isAdmin());

      // Create / Update: Must be active distributor owning this record
      // Validation: packet_size must be positive integer (> 0); prices must be non-negative numbers (>= 0)
      allow create, update: if isDistributor(request.resource.data.distributor_id) &&
                               (request.resource.data.distributor_id == docId ||
                                docId.startsWith(request.resource.data.distributor_id + '_')) &&
                               request.resource.data.distributor_id is string &&
                               request.resource.data.packet_size is int &&
                               request.resource.data.packet_size > 0 &&
                               request.resource.data.purchase_price is number &&
                               request.resource.data.purchase_price >= 0 &&
                               request.resource.data.selling_price is number &&
                               request.resource.data.selling_price >= 0;

      // Products are never deleted; inactive status is managed via is_active flag
      allow delete: if false;
    }`;

const newBlock = `    // distributor_products: Distributor-isolated product catalog, packet size & pricing overrides
    match /distributor_products/{docId} {
      // Read: Allowed if caller is the owning distributor or admin
      allow read: if isAuthenticated() &&
                     ((resource != null && isDistributor(resource.data.distributor_id)) ||
                      isDistributor(docId) ||
                      isAdmin());

      // Create / Update: Must be active distributor owning this record
      // Validation: packet_size must be positive integer (> 0); prices must be non-negative numbers (>= 0)
      allow create, update: if isDistributor(request.resource.data.distributor_id) &&
                               (request.resource.data.distributor_id == docId ||
                                (request.resource.data.product_id is string && docId == (request.resource.data.distributor_id + '_' + request.resource.data.product_id))) &&
                               request.resource.data.distributor_id is string &&
                               request.resource.data.packet_size is int &&
                               request.resource.data.packet_size > 0 &&
                               request.resource.data.purchase_price is number &&
                               request.resource.data.purchase_price >= 0 &&
                               request.resource.data.selling_price is number &&
                               request.resource.data.selling_price >= 0;

      // Products are never deleted; inactive status is managed via is_active flag
      allow delete: if false;
    }`;

for (const f of files) {
  let content = fs.readFileSync(f, 'utf8');
  const isCrlf = content.includes('\r\n');
  if (isCrlf) content = content.replace(/\r\n/g, '\n');

  if (!content.includes(oldBlock)) {
    console.error("Target block not found in " + f);
    process.exit(1);
  }
  content = content.replace(oldBlock, newBlock);
  if (isCrlf) content = content.replace(/\n/g, '\r\n');

  fs.writeFileSync(f, content, 'utf8');
  const hash = crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').toUpperCase();
  console.log(`Updated ${f} -> SHA256: ${hash}`);
}

