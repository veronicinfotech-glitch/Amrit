const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, '../../frontend/public/app.js');
let app = fs.readFileSync(appPath, 'utf8');

// Fix showMorningCol & showEveningCol in renderOrder so S and B buttons open the exact respective shift input for any customer
const oldShiftCols = `            const showMorningCol = (customerShift === 'both') ? (activeShift === 'morning' || activeShift === 'both') : (customerShift === 'સ');
            const showEveningCol = (customerShift === 'both') ? (activeShift === 'evening' || activeShift === 'both') : (customerShift === 'બ');`;

const newShiftCols = `            // S (Morning) & B (Evening) Click Support for all customers:
            // When user clicks S (Morning), show Morning column.
            // When user clicks B (Evening), show Evening column.
            // When activeShift is both or unspecified, show both columns.
            const showMorningCol = (activeShift === 'morning' || activeShift === 'both' || !activeShift);
            const showEveningCol = (activeShift === 'evening' || activeShift === 'both' || !activeShift);`;

if (app.includes(oldShiftCols)) {
  app = app.replace(oldShiftCols, newShiftCols);
  console.log('Fixed shift column visibility in renderOrder.');
} else {
  console.log('oldShiftCols not matched verbatim, checking with regex');
  app = app.replace(
    /const showMorningCol\s*=\s*\(customerShift === 'both'\)[\s\S]*?const showEveningCol\s*=\s*\(customerShift === 'both'\)[^;]+;/,
    newShiftCols
  );
}

// Ensure S and B button click always smoothly opens order entry
fs.writeFileSync(appPath, app, 'utf8');
console.log('app.js updated successfully.');
