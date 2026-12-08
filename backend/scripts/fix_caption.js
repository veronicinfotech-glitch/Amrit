const fs = require('fs');
let content = fs.readFileSync('frontend/public/app.js', 'utf8');

// Replace the caption lines with safe backtick or escaped string
const targetRegex = /const caption = '🥛[\s\S]*?\(new Date\(\)\.toLocaleDateString\('gu-IN'\)\);/;
const replacement = `const caption = \`🥛 *અમૃત મિલ્ક - ઓર્ડર બિલ*\\n👤 ગ્રાહક: \${data.member.full_name}\\n📦 બિલ રકમ: ₹\${data.totalAmt.toFixed(2)}\\n💵 જમા રકમ: ₹\${data.customJama.toFixed(2)}\\n🔴 બાકી રકમ: ₹\${baki.toFixed(2)}\\nતારીખ: \${new Date().toLocaleDateString('gu-IN')}\`;`;

if (targetRegex.test(content)) {
  content = content.replace(targetRegex, replacement);
  fs.writeFileSync('frontend/public/app.js', content, 'utf8');
  console.log('Successfully fixed caption in app.js');
} else {
  console.log('Regex did not match caption');
}
