const fs = require('fs');
const path = require('path');

const fePath = path.join(__dirname, '../../frontend/public/index.html');
const andPath = path.join(__dirname, '../../android-app/app/src/main/assets/index.html');

const search = '<script src="html2pdf.bundle.min.js"></script>';
const repl = `<script src="html2canvas.min.js"></script>
  <script src="jspdf.umd.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
  <script src="html2pdf.bundle.min.js"></script>`;

[fePath, andPath].forEach(filePath => {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    if (content.includes(search)) {
      content = content.replace(search, repl);
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Successfully updated:', filePath);
    } else {
      console.log('Search target not found or already updated in:', filePath);
    }
  }
});
