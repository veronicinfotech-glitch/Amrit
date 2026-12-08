const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, '../../frontend/public/app.js'),
  path.join(__dirname, '../../android-app/app/src/main/assets/app.js')
];

files.forEach(filePath => {
  let content = fs.readFileSync(filePath, 'utf8');
  
  const target = `  getSubscriptionStatus() {
    const username = this.user ? (this.user.username || this.user.full_name || '') : '';
    return this.getUserSubscription(username);
  }
    }

    // No paid code entered yet -> Check 2-day free trial
    if (!trialStartStr) {
      const startStr = today.toISOString().split('T')[0];
      localStorage.setItem('amrit_trial_start', startStr);
      return { status: 'trial', isSuperAdmin: false, trialDaysLeft: 2, plan: '૨-દિવસ ફ્રી ટ્રાયલ' };
    }

    const trialDate = new Date(trialStartStr);
    trialDate.setHours(0, 0, 0, 0);
    const trialDiffTime = today.getTime() - trialDate.getTime();
    const trialDaysPassed = Math.floor(trialDiffTime / (1000 * 60 * 60 * 24));

    if (trialDaysPassed <= 2) {
      return {
        status: 'trial',
        isSuperAdmin: false,
        trialDaysLeft: Math.max(0, 2 - trialDaysPassed),
        plan: '૨-દિવસ ફ્રી ટ્રાયલ'
      };
    }

    return { status: 'expired', isSuperAdmin: false, trialExpired: true, plan: 'None' };
  }`;

  const replacement = `  getSubscriptionStatus() {
    const username = this.user ? (this.user.username || this.user.full_name || '') : '';
    return this.getUserSubscription(username);
  }`;

  if (content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Cleaned up target in:', filePath);
  } else {
    // Try normalized CRLF / LF replacement
    const normContent = content.replace(/\r\n/g, '\n');
    const normTarget = target.replace(/\r\n/g, '\n');
    const normRepl = replacement.replace(/\r\n/g, '\n');
    if (normContent.includes(normTarget)) {
      content = normContent.replace(normTarget, normRepl);
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Cleaned up target (normalized) in:', filePath);
    } else {
      console.warn('Target not found in:', filePath);
    }
  }
});
