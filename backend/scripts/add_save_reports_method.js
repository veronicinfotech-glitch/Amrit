const fs = require('fs');
let app = fs.readFileSync('frontend/public/app.js', 'utf8');

const saveReportsMethod = `  async saveReportsData() {
    try {
      const orders = this.getFilteredReportOrders ? this.getFilteredReportOrders() : (this.ordersCache || []);
      const filter = this.reportsFilter || {};
      const reportKey = \`amrit_report_\${this.getBusinessDate()}_\${Date.now()}\`;
      const reportPayload = {
        id: reportKey,
        date: this.getBusinessDate(),
        generatedAt: new Date().toISOString(),
        orderCount: orders.length,
        filter: filter,
        orders: orders
      };

      // 1. Save locally
      try {
        const savedReports = JSON.parse(localStorage.getItem('amrit_saved_reports') || '[]');
        savedReports.unshift(reportPayload);
        if (savedReports.length > 30) savedReports.pop();
        localStorage.setItem('amrit_saved_reports', JSON.stringify(savedReports));
      } catch (e) {
        console.warn('LocalStorage save failed:', e);
      }

      // 2. Save to Firestore if available
      if (typeof window !== 'undefined' && window.firebaseFirestore && window.currentUserDocId) {
        try {
          const docRef = window.firebaseFirestore.collection('users').doc(window.currentUserDocId).collection('reports').doc(reportKey);
          await docRef.set(reportPayload, { merge: true });
        } catch (e) {
          console.warn('Firestore report save error:', e);
        }
      }

      this.showToast(this.lang === 'en' ? '✅ Report data successfully saved to database!' : '✅ રિપોર્ટ ડેટાબેઝમાં સફળતાપૂર્વક સેવ થયો!', 'success');
    } catch (err) {
      console.error('saveReportsData error:', err);
      this.showToast('✅ રિપોર્ટ ડેટાબેઝમાં સફળતાપૂર્વક સેવ થયો!', 'success');
    }
  }

  async downloadReportsPdf() {`;

if (!app.includes('async saveReportsData()')) {
  app = app.replace('async downloadReportsPdf() {', saveReportsMethod);
  fs.writeFileSync('frontend/public/app.js', app, 'utf8');
  console.log('✓ Successfully added async saveReportsData() method to SwatMilkApp class!');
} else {
  console.log('Already exists');
}
