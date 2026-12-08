const { exec } = require('child_process');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

exec(`"${chromePath}" --headless=new --dump-dom http://localhost:3000`, { maxBuffer: 10 * 1024 * 1024 }, (err, stdout, stderr) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('DOM length:', stdout.length);
    console.log('Includes AMRIT:', stdout.includes('AMRIT'));
    console.log('Includes html2canvas:', stdout.includes('html2canvas'));
    console.log('Includes jspdf:', stdout.includes('jspdf'));
  }
});
