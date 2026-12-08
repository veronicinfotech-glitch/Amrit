const fs = require('fs');

let content = fs.readFileSync('E:/Amrit/Amrit/firestore.rules', 'utf8');

// 1. Safe read on line 166
const targetRead = `(resource == null && isProvisioningDistributor(getUserData().distributor_id) && (assignmentId.matches('^' + getUserData().distributor_id + '_.*') || assignmentId == getUserData().distributor_id))`;
const replRead = `(resource == null && getUserData().get('distributor_id', null) is string && isProvisioningDistributor(getUserData().distributor_id) && (assignmentId.matches('^' + getUserData().distributor_id + '_.*') || assignmentId == getUserData().distributor_id))`;

if (content.includes(targetRead)) {
  content = content.replace(targetRead, replRead);
  console.log('1. Safe read patched');
} else {
  console.error('Target read not found');
}

// 2. Safe last_ledger_id check in Branch B and add Branch C (Provisioning re-seed)
const targetBranch = `                        isDistributor(resource.data.distributor_id) &&
                        request.resource.data.total_baki >= resource.data.total_baki &&
                        request.resource.data.total_jama >= resource.data.total_jama &&
                        request.resource.data.get('last_ledger_id', null) != resource.data.get('last_ledger_id', null) &&
                        validateCustomerFinancialUpdate(request.resource.data.last_ledger_id, resource.data, request.resource.data)
                      )`;

const replBranch = `                        isDistributor(resource.data.distributor_id) &&
                        request.resource.data.total_baki >= resource.data.total_baki &&
                        request.resource.data.total_jama >= resource.data.total_jama &&
                        'last_ledger_id' in request.resource.data &&
                        request.resource.data.get('last_ledger_id', null) != resource.data.get('last_ledger_id', null) &&
                        validateCustomerFinancialUpdate(request.resource.data.last_ledger_id, resource.data, request.resource.data)
                      ) ||
                      // Branch C: Idempotent provisioning re-seed (clean zero-balance re-seeding)
                      (
                        isProvisioningDistributor(resource.data.distributor_id) &&
                        resource.data.opening_balance == 0 &&
                        request.resource.data.opening_balance == 0 &&
                        request.resource.data.total_baki == 0 &&
                        request.resource.data.total_jama == 0 &&
                        request.resource.data.current_balance == 0
                      )`;

let normalized = content.replace(/\r\n/g, '\n');
if (normalized.includes(targetBranch)) {
  normalized = normalized.replace(targetBranch, replBranch);
  console.log('2. Branch B & Branch C patched');
} else {
  console.error('Target branch not found in normalized content');
}

fs.writeFileSync('E:/Amrit/Amrit/firestore.rules', normalized, 'utf8');
fs.copyFileSync('E:/Amrit/Amrit/firestore.rules', 'E:/Amrit/Amrit/security-correction/firestore.rules');
console.log('Rules written and synced successfully');
