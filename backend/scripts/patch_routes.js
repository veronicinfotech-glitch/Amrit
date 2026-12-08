const fs = require('fs');
let code = fs.readFileSync('backend/routes/api.js', 'utf8');

const target = "router.get('/admin/codes', authorize('admin'), AuthController.listCodes);";
const replacement = "router.get('/admin/codes', authorize('admin'), AuthController.listCodes);\nrouter.get('/admin/all-users', authorize('admin'), AuthController.listAdminUsers);";

if (code.includes(target) && !code.includes('/admin/all-users')) {
  code = code.replace(target, replacement);
  fs.writeFileSync('backend/routes/api.js', code, 'utf8');
  console.log('✓ Added /admin/all-users route');
} else {
  console.log('Already present or target not found');
}
