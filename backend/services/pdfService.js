const PDFDocument = require('pdfkit');

class PdfService {
  /**
   * Generate Collection Receipt (Compact / Thermal Slip format)
   */
  static generateCollectionReceipt(collection, center, member) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ size: [280, 480], margin: 15 });
        const buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', reject);

        // Header Branding
        doc.fontSize(14).font('Helvetica-Bold').text('SWAT MILK REPORT', { align: 'center' });
        doc.fontSize(10).font('Helvetica').text(center ? center.name : 'Milk Collection Center', { align: 'center' });
        if (center && center.contact_number) {
          doc.fontSize(8).text(`Phone: ${center.contact_number}`, { align: 'center' });
        }
        doc.moveDown(0.3);
        doc.fontSize(8).text('----------------------------------------------------', { align: 'center' });
        doc.fontSize(10).font('Helvetica-Bold').text('MILK COLLECTION RECEIPT', { align: 'center' });
        doc.fontSize(8).text('----------------------------------------------------', { align: 'center' });
        doc.moveDown(0.5);

        // Details
        const left = 20;
        const right = 150;
        let y = doc.y;

        const addRow = (label, val, isBold = false) => {
          doc.font(isBold ? 'Helvetica-Bold' : 'Helvetica').fontSize(9);
          doc.text(label, left, y);
          doc.text(String(val), right, y);
          y += 16;
          doc.y = y;
        };

        addRow('Receipt No:', `REC-${String(collection.id).padStart(6, '0')}`);
        addRow('Date & Time:', `${collection.collection_date} ${collection.collection_time || ''}`);
        addRow('Shift / Session:', (collection.session || '').toUpperCase());
        addRow('Member Code:', collection.member_code || (member ? member.member_code : 'N/A'), true);
        addRow('Farmer Name:', member ? member.full_name : 'Valued Member');
        addRow('Milk Type:', (collection.milk_type || 'COW').toUpperCase());
        
        y += 4;
        doc.fontSize(8).text('----------------------------------------------------', { align: 'center' });
        y += 12;

        addRow('Quantity (L):', `${parseFloat(collection.quantity).toFixed(2)} Ltr`, true);
        addRow('Fat %:', `${parseFloat(collection.fat).toFixed(2)} %`);
        addRow('SNF %:', `${parseFloat(collection.snf).toFixed(2)} %`);
        if (collection.clr) {
          addRow('CLR:', `${parseFloat(collection.clr).toFixed(1)}`);
        }
        addRow('Rate / Litre:', `Rs. ${parseFloat(collection.rate).toFixed(2)} / L`);

        y += 4;
        doc.fontSize(8).text('=====================================', { align: 'center' });
        y += 14;

        doc.fontSize(11).font('Helvetica-Bold');
        doc.text('TOTAL AMOUNT:', left, y);
        doc.text(`Rs. ${parseFloat(collection.amount).toFixed(2)}`, right, y);
        y += 24;

        doc.fontSize(8).font('Helvetica');
        doc.text(`Operator: ${collection.operator_name || 'Staff'}`, left, y);
        y += 20;
        doc.text('Thank you for delivering pure milk!', { align: 'center' });
        doc.fontSize(7).text('Powered by Swat Milk Report System', { align: 'center' });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Generate Farmer Statement / Passbook (A4 format)
   */
  static generateMemberStatement(member, center, collections, payments, settlement, startDate, endDate) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ size: 'A4', margin: 30 });
        const buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', reject);

        // Center Header
        doc.fontSize(18).font('Helvetica-Bold').text('SWAT MILK REPORT', { align: 'center' });
        doc.fontSize(12).font('Helvetica').text(center ? center.name : 'Milk Collection & Dairy Society', { align: 'center' });
        if (center && center.address) {
          doc.fontSize(9).text(`${center.address}, ${center.village || ''} ${center.district || ''}`, { align: 'center' });
        }
        doc.moveDown(0.5);
        doc.fontSize(13).font('Helvetica-Bold').text(`MEMBER STATEMENT & MILK PASSBOOK`, { align: 'center' });
        doc.fontSize(10).font('Helvetica').text(`Period: ${startDate} to ${endDate}`, { align: 'center' });
        doc.moveDown(0.8);

        // Member Box
        const startY = doc.y;
        doc.rect(30, startY, 535, 60).stroke('#2563eb');
        doc.fontSize(10).font('Helvetica-Bold').text(`Farmer: ${member.full_name}`, 40, startY + 10);
        doc.font('Helvetica').text(`Member ID: ${member.member_code}`, 40, startY + 25);
        doc.text(`Mobile: ${member.mobile}`, 40, startY + 40);

        doc.font('Helvetica-Bold').text(`Bank: ${member.bank_name || 'N/A'}`, 320, startY + 10);
        doc.font('Helvetica').text(`Account: ${member.bank_account_no || 'N/A'}`, 320, startY + 25);
        doc.text(`IFSC: ${member.ifsc_code || 'N/A'}`, 320, startY + 40);

        doc.y = startY + 75;

        // Table Header
        let y = doc.y;
        doc.rect(30, y, 535, 20).fill('#e2e8f0');
        doc.fillColor('#000').font('Helvetica-Bold').fontSize(8);
        doc.text('Date', 35, y + 6);
        doc.text('Shift', 90, y + 6);
        doc.text('Type', 130, y + 6);
        doc.text('Qty (L)', 170, y + 6);
        doc.text('Fat %', 220, y + 6);
        doc.text('SNF %', 270, y + 6);
        doc.text('Rate/L', 330, y + 6);
        doc.text('Amount (Rs)', 410, y + 6);
        doc.text('Status', 500, y + 6);

        y += 22;
        doc.font('Helvetica').fontSize(8);

        let totalQty = 0;
        let totalAmt = 0;
        let fatSum = 0;
        let snfSum = 0;

        collections.forEach((c, idx) => {
          if (y > 720) {
            doc.addPage();
            y = 30;
          }
          const rowBg = idx % 2 === 0 ? '#f8fafc' : '#ffffff';
          doc.rect(30, y - 2, 535, 16).fill(rowBg);
          doc.fillColor('#1e293b');

          doc.text(c.collection_date, 35, y + 2);
          doc.text(c.session.toUpperCase().substring(0, 1), 95, y + 2);
          doc.text(c.milk_type.toUpperCase(), 130, y + 2);
          doc.text(parseFloat(c.quantity).toFixed(2), 170, y + 2);
          doc.text(parseFloat(c.fat).toFixed(2), 220, y + 2);
          doc.text(parseFloat(c.snf).toFixed(2), 270, y + 2);
          doc.text(parseFloat(c.rate).toFixed(2), 330, y + 2);
          doc.text(parseFloat(c.amount).toFixed(2), 410, y + 2);
          doc.text('OK', 505, y + 2);

          totalQty += parseFloat(c.quantity);
          totalAmt += parseFloat(c.amount);
          fatSum += parseFloat(c.fat) * parseFloat(c.quantity);
          snfSum += parseFloat(c.snf) * parseFloat(c.quantity);

          y += 16;
        });

        // Totals Row
        const avgFat = totalQty > 0 ? (fatSum / totalQty).toFixed(2) : '0.00';
        const avgSnf = totalQty > 0 ? (snfSum / totalQty).toFixed(2) : '0.00';

        y += 4;
        doc.rect(30, y, 535, 22).fill('#1e293b');
        doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9);
        doc.text('TOTAL / AVERAGES', 35, y + 6);
        doc.text(`${totalQty.toFixed(2)} L`, 170, y + 6);
        doc.text(`${avgFat}%`, 220, y + 6);
        doc.text(`${avgSnf}%`, 270, y + 6);
        doc.text(`Rs. ${totalAmt.toFixed(2)}`, 410, y + 6);

        y += 35;
        doc.fillColor('#000000');

        // Financial Summary Box
        const finY = y;
        doc.rect(30, finY, 535, 60).fill('#f1f5f9');
        doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(10);
        doc.text('SETTLEMENT SUMMARY', 40, finY + 8);
        doc.font('Helvetica').fontSize(9);
        doc.text(`Gross Milk Value: Rs. ${totalAmt.toFixed(2)}`, 40, finY + 24);
        
        let totalPaid = 0;
        if (payments && payments.length > 0) {
          totalPaid = payments.reduce((acc, p) => acc + (parseFloat(p.amount) || 0), 0);
        }
        const pending = Math.max(0, totalAmt - totalPaid);

        doc.text(`Total Payments Disbursed: Rs. ${totalPaid.toFixed(2)}`, 40, finY + 40);
        doc.font('Helvetica-Bold').fontSize(11).fillColor('#16a34a');
        doc.text(`NET PAYABLE BALANCE: Rs. ${pending.toFixed(2)}`, 300, finY + 24);

        // Signatures
        const sigY = finY + 80;
        doc.fillColor('#000000').font('Helvetica').fontSize(9);
        doc.text('__________________________', 50, sigY);
        doc.text("Farmer's Signature", 65, sigY + 14);

        doc.text('__________________________', 390, sigY);
        doc.text('Authorized Dairy Signatory', 400, sigY + 14);

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Generate Center Daily Collection Shift Report
   */
  static generateDailyCenterReport(center, date, session, collections, summary) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ size: 'A4', margin: 30 });
        const buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', reject);

        // Header
        doc.fontSize(18).font('Helvetica-Bold').text('SWAT MILK REPORT', { align: 'center' });
        doc.fontSize(12).font('Helvetica').text(center ? center.name : 'Milk Collection Center', { align: 'center' });
        doc.fontSize(11).font('Helvetica-Bold').text(`DAILY COLLECTION REPORT - ${date} (${(session || 'ALL').toUpperCase()})`, { align: 'center' });
        doc.moveDown(0.8);

        // Summary KPI Bar
        let y = doc.y;
        doc.rect(30, y, 535, 45).fill('#e0f2fe');
        doc.fillColor('#0369a1').font('Helvetica-Bold').fontSize(10);
        doc.text(`Total Litres: ${parseFloat(summary.totalQuantity || 0).toFixed(2)} L`, 40, y + 10);
        doc.text(`Total Collections: ${summary.totalCount || collections.length}`, 180, y + 10);
        doc.text(`Total Value: Rs. ${parseFloat(summary.totalAmount || 0).toFixed(2)}`, 320, y + 10);
        doc.text(`Avg Fat: ${parseFloat(summary.avgFat || 0).toFixed(2)}%`, 40, y + 26);
        doc.text(`Avg SNF: ${parseFloat(summary.avgSnf || 0).toFixed(2)}%`, 180, y + 26);
        doc.text(`Avg Rate: Rs. ${parseFloat(summary.avgRate || 0).toFixed(2)}/L`, 320, y + 26);

        y += 55;

        // Table Header
        doc.rect(30, y, 535, 20).fill('#0284c7');
        doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8);
        doc.text('#', 35, y + 6);
        doc.text('Code', 55, y + 6);
        doc.text('Member Name', 115, y + 6);
        doc.text('Session', 230, y + 6);
        doc.text('Type', 275, y + 6);
        doc.text('Qty (L)', 320, y + 6);
        doc.text('Fat %', 370, y + 6);
        doc.text('SNF %', 415, y + 6);
        doc.text('Rate', 460, y + 6);
        doc.text('Amount (Rs)', 500, y + 6);

        y += 22;
        doc.font('Helvetica').fontSize(8);

        collections.forEach((c, idx) => {
          if (y > 750) {
            doc.addPage();
            y = 30;
          }
          const rowBg = idx % 2 === 0 ? '#f8fafc' : '#ffffff';
          doc.rect(30, y - 2, 535, 16).fill(rowBg);
          doc.fillColor('#1e293b');

          doc.text(String(idx + 1), 35, y + 2);
          doc.text(c.member_code, 55, y + 2);
          doc.text((c.member_name || c.full_name || 'Farmer').substring(0, 20), 115, y + 2);
          doc.text(c.session.toUpperCase(), 230, y + 2);
          doc.text(c.milk_type.toUpperCase(), 275, y + 2);
          doc.text(parseFloat(c.quantity).toFixed(2), 320, y + 2);
          doc.text(parseFloat(c.fat).toFixed(2), 370, y + 2);
          doc.text(parseFloat(c.snf).toFixed(2), 415, y + 2);
          doc.text(parseFloat(c.rate).toFixed(2), 460, y + 2);
          doc.text(parseFloat(c.amount).toFixed(2), 500, y + 2);

          y += 16;
        });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}

module.exports = PdfService;
