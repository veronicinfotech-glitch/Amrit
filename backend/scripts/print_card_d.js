const fs = require('fs');

let appCode = fs.readFileSync('frontend/public/app.js', 'utf8');
appCode = appCode.replace('const app = new SwatMilkApp();', 'var testAppInstance = new SwatMilkApp(); window.app = testAppInstance;');

global.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  localStorage: { getItem: () => null, setItem: () => {} },
  history: { pushState: () => {} },
  scrollTo: () => {}
};
global.localStorage = global.window.localStorage;
global.document = {
  getElementById: () => ({ textContent: '', innerHTML: '', value: '', style: {}, classList: { add: () => {}, remove: () => {} } }),
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => ({ style: {} }),
  body: { appendChild: () => {}, classList: { add: () => {}, remove: () => {} } },
  addEventListener: () => {}
};

eval(appCode);
const myApp = global.window.app;

const custD = { id: 104, member_code: 'CUST-D', full_name: 'Customer D', shift: '', show_in_home: true };
myApp.membersCache = [custD];
const htmlD = myApp.renderHomeCustomerCardsHtml();
console.log(htmlD);
