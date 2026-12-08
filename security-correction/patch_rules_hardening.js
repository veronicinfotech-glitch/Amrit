const fs = require('fs');

let content = fs.readFileSync('E:/Amrit/Amrit/firestore.rules', 'utf8');

// 1. Boundary check in user update
const target1 = `(resource.data.status == 'provisioning' &&
             request.resource.data.status == 'active' &&
             request.resource.data.provisioning_status == 'completed')`;

const repl1 = `(resource.data.status == 'provisioning' &&
             request.resource.data.status == 'active' &&
             request.resource.data.provisioning_status == 'completed' &&
             exists(/databases/$(database)/documents/distributor_customers/$(resource.data.distributor_id + '_1')) &&
             exists(/databases/$(database)/documents/distributor_customers/$(resource.data.distributor_id + '_29')) &&
             exists(/databases/$(database)/documents/distributor_products/$(resource.data.distributor_id + '_1')) &&
             exists(/databases/$(database)/documents/distributor_products/$(resource.data.distributor_id + '_30')))`;

let normalizedContent = content.replace(/\r\n/g, '\n');
if (normalizedContent.includes(target1)) {
  normalizedContent = normalizedContent.replace(target1, repl1);
  console.log('1. Boundary checks added to user update rule');
} else {
  console.error('Target 1 not found');
}

// 2. Safe last_ledger_id in distributor_customers update
const target2 = `request.resource.data.last_ledger_id == resource.data.last_ledger_id`;
const repl2 = `request.resource.data.get('last_ledger_id', null) == resource.data.get('last_ledger_id', null)`;
if (normalizedContent.includes(target2)) {
  normalizedContent = normalizedContent.replace(target2, repl2);
  console.log('2. Safe last_ledger_id equality check added');
} else {
  console.error('Target 2 not found');
}

const target3 = `request.resource.data.last_ledger_id != resource.data.last_ledger_id`;
const repl3 = `request.resource.data.get('last_ledger_id', null) != resource.data.get('last_ledger_id', null)`;
if (normalizedContent.includes(target3)) {
  normalizedContent = normalizedContent.replace(target3, repl3);
  console.log('3. Safe last_ledger_id inequality check added');
} else {
  console.error('Target 3 not found');
}

// 4. Remove resource == null from reports, inventory, suppliers, settings
['reports', 'inventory', 'suppliers', 'settings'].forEach(col => {
  const colRegex = new RegExp(`match /${col}/\\{([a-zA-Z0-9_]+)\\}\\s*\\{\\s*allow read: if isAuthenticated\\(\\) && \\([\\s\\S]*?\\);`);
  if (colRegex.test(normalizedContent)) {
    normalizedContent = normalizedContent.replace(colRegex, `match /${col}/$1 {\n      allow read: if isAuthenticated() && resource != null &&\n                  (isDistributor(resource.data.distributor_id) || isProvisioningDistributor(resource.data.distributor_id));`);
    console.log(`4. Isolated collection: ${col}`);
  } else {
    console.log(`Could not find allow read block for ${col}`);
  }
});

fs.writeFileSync('E:/Amrit/Amrit/firestore.rules', normalizedContent, 'utf8');
fs.copyFileSync('E:/Amrit/Amrit/firestore.rules', 'E:/Amrit/Amrit/security-correction/firestore.rules');
console.log('Rules written and synced to security-correction/firestore.rules successfully');
