const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profileDir = path.resolve('tmp_chrome_profile');
const screenshotPath = path.resolve('startup_screenshot.png');

if (!fs.existsSync(profileDir)) {
  fs.mkdirSync(profileDir, { recursive: true });
}

console.log('--- Launching Chrome Headless to capture console & screenshot ---');
const args = [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--enable-logging=stderr',
  '--v=1',
  `--user-data-dir=${profileDir}`,
  `--screenshot=${screenshotPath}`,
  '--window-size=412,915',
  '--virtual-time-budget=3000',
  'http://localhost:5000'
];

const chrome = spawn(chromePath, args);

let stderr = '';
let stdout = '';

chrome.stdout.on('data', d => { stdout += d.toString(); });
chrome.stderr.on('data', d => { stderr += d.toString(); });

chrome.on('close', code => {
  console.log('Chrome exited with code:', code);
  console.log('Stdout:', stdout);
  console.log('Stderr (logs):', stderr);
  console.log('Screenshot exists?', fs.existsSync(screenshotPath));
  if (fs.existsSync(screenshotPath)) {
    console.log('Screenshot size:', fs.statSync(screenshotPath).size);
  }
});

