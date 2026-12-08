const fs = require('fs');
const content = fs.readFileSync('E:/Amrit/Amrit/frontend/public/app.js', 'utf8');

function findOccurrences(regex, label) {
  let matches = [...content.matchAll(regex)];
  console.log(`${label} matches: ${matches.length}`);
  matches.slice(0, 5).forEach(m => {
    const lineNo = content.substring(0, m.index).split('\n').length;
    console.log(`  Line ${lineNo}: ${m[0].substring(0, 80)}`);
  });
}

findOccurrences(/resumeDistributorProvisioning/g, 'resumeDistributorProvisioning');
findOccurrences(/handlePublicRegistration/g, 'handlePublicRegistration');
findOccurrences(/saveCurrentOrderLocallyAsync/g, 'saveCurrentOrderLocallyAsync');
findOccurrences(/visitsCache/g, 'visitsCache');
findOccurrences(/recordCustomerVisit/g, 'recordCustomerVisit');
findOccurrences(/getCustomerDailyOrderStatus/g, 'getCustomerDailyOrderStatus');
findOccurrences(/renderReports/g, 'renderReports');
findOccurrences(/openAllOrdersReportModal/g, 'openAllOrdersReportModal');
findOccurrences(/renderHomeCustomerCard/g, 'renderHomeCustomerCard');
