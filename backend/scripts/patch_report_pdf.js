const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

const oldReportStart = `  generateOfficialReportHtml(orders, filter = {}) {`;
const oldReportEnd = `      </div>\n    \`;\n  }\n\n  downloadReportsPdf() {`;

const reportStartIdx = code.indexOf(oldReportStart);
const reportEndIdx = code.indexOf('downloadReportsPdf() {');

if (reportStartIdx !== -1 && reportEndIdx !== -1) {
  const newOfficialReportHtml = `  generateOfficialReportHtml(orders, filter = {}) {
    const today = this.getBusinessDate();
    let totalQty = 0;
    let totalAmt = 0;

    // Expand all items
    const expandedRows = [];
    orders.forEach((o) => {
      const items = (o.items && Array.isArray(o.items) && o.items.length > 0) ? o.items : [o];
      const custMem = (this.membersCache || []).find(m => m.full_name === o.member_name || m.nameGu === o.member_name || String(m.id) === String(o.member_id));
      const memShift = this.getCustomerShift(custMem);
      let shiftText = '';
      if (o.session === 'morning' || memShift === 'સ') {
        shiftText = '☀️ સવાર';
      } else if (o.session === 'evening' || memShift === 'બ') {
        shiftText = '🌙 સાંજ';
      } else {
        shiftText = '☀️🌙 સ+બ';
      }
      const orderNo = o.order_no || ('ORD-' + String(o.id).slice(-6));

      items.forEach((item) => {
        const p = (this.products || []).find(x => x.id === (item.productId || item.product_id) || x.nameGu === (item.productName || item.product_name)) || {};
        const baseQty = parseFloat(item.baseQuantity || item.base_quantity || this.getProductBaseQty(p) || 24);
        const mult = parseFloat(item.orderMultiplier || item.multiplier || item.order_multiplier || 1);
        const finalQty = parseFloat(item.finalQuantity || item.quantity || item.qty || (mult * baseQty));
        const rate = parseFloat(item.rate || item.unitPrice || p.rate || 0);
        const amt = parseFloat(item.amount || item.totalAmount || (finalQty * rate));
        const prodName = item.productName || item.nameGu || item.product_name || p.nameGu || 'Milk Product';

        totalQty += finalQty;
        totalAmt += amt;

        expandedRows.push({
          orderNo,
          memberName: o.member_name || 'Customer',
          memberCode: o.member_code || '',
          date: o.date || today,
          prodName,
          baseQty,
          mult,
          finalQty,
          rate,
          amt,
          shiftText,
          status: o.status === 'active' ? 'સક્રિય' : (o.status || 'પૂર્ણ')
        });
      });
    });

    const isEn = this.lang === 'en';
    const periodStr = (filter.startDate || filter.endDate)
      ? \`\${filter.startDate || (isEn ? 'Beginning' : 'શરૂઆત')} \${isEn ? 'to' : 'થી'} \${filter.endDate || (isEn ? 'Today' : 'આજે')}\`
      : (isEn ? 'All Available Records' : 'બધા ઉપલબ્ધ રેકોર્ડ');

    let shiftFilterStr = isEn ? 'All Shifts' : 'બધી શિફ્ટ';
    if (filter.shift === 'morning') shiftFilterStr = isEn ? 'Morning' : 'સવાર';
    else if (filter.shift === 'evening') shiftFilterStr = isEn ? 'Evening' : 'સાંજ';
    else if (filter.shift === 'both') shiftFilterStr = isEn ? 'Both' : 'સવાર+સાંજ';

    // MULTI-PAGE CHUNKING FOR REPORTS: Page 1 holds 14 rows, subsequent hold 18 rows
    const pages = [];
    if (expandedRows.length <= 14) {
      pages.push({ isFirst: true, isLast: true, pageNum: 1, rows: expandedRows });
    } else {
      let remaining = [...expandedRows];
      let pNum = 1;
      pages.push({ isFirst: true, isLast: false, pageNum: pNum++, rows: remaining.splice(0, 14) });
      while (remaining.length > 0) {
        pages.push({ isFirst: false, isLast: remaining.length <= 18, pageNum: pNum++, rows: remaining.splice(0, 18) });
      }
    }

    const totalPages = pages.length;
    let globalRowIndex = 1;

    const pagesHtml = pages.map(pg => {
      let trHtml = '';
      pg.rows.forEach(r => {
        const bg = (globalRowIndex % 2 === 0) ? '#ffffff' : '#f8fafc';
        trHtml += \`
          <tr style="background: \${bg}; border-bottom: 1px solid #cbd5e1; page-break-inside: avoid;">
            <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 700; font-size: 9px; color: #475569;">\${globalRowIndex++}</td>
            <td style="padding: 6px 4px; border-right: 1px solid #cbd5e1; font-size: 9px; font-weight: 700; color: #0860BC; text-align: center;">\${r.orderNo}</td>
            <td style="padding: 6px 6px; border-right: 1px solid #cbd5e1;">
              <div style="font-weight: 800; font-size: 10px; color: #0f172a;">\${r.memberName}</div>
              <div style="font-size: 8px; font-weight: 700; color: #64748b;">\${r.memberCode ? '#' + r.memberCode : ''}</div>
            </td>
            <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-size: 9px; font-weight: 700; color: #334155;">\${r.date}</td>
            <td style="padding: 6px 6px; border-right: 1px solid #cbd5e1; font-weight: 800; font-size: 9.5px; color: #0f172a;">\${r.prodName}</td>
            <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 800; font-size: 9.5px; color: #475569;">\${r.baseQty}</td>
            <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 900; font-size: 9.5px; color: #0284c7;">\${r.mult}</td>
            <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 900; font-size: 10px; color: #0860BC;">\${r.finalQty} Qty</td>
            <td style="padding: 6px 4px; text-align: right; border-right: 1px solid #cbd5e1; font-size: 9.5px; font-weight: 700; color: #334155;">₹\${r.rate.toFixed(2)}</td>
            <td style="padding: 6px 6px; text-align: right; border-right: 1px solid #cbd5e1; font-weight: 900; font-size: 10px; color: #15803d;">₹\${r.amt.toFixed(2)}</td>
            <td style="padding: 6px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-size: 8.5px; font-weight: 700; color: #334155;">\${r.shiftText}</td>
            <td style="padding: 6px 4px; text-align: center; font-size: 8.5px; font-weight: 800; color: #166534;">\${r.status}</td>
          </tr>
        \`;
      });

      return \`
        <div class="pdf-page" style="width: 794px; min-height: 1122px; max-height: 1122px; box-sizing: border-box; padding: 32px 36px; margin: 0 auto 20px auto; background: #ffffff; color: #0f172a; font-family: 'Noto Sans Gujarati', Arial, sans-serif; position: relative; border: 1.5px solid #0860BC; display: flex; flex-direction: column; justify-content: space-between;">
          <div style="position: relative; z-index: 1;">
            \${pg.isFirst ? \`
              <!-- TOP LETTERHEAD -->
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0860BC; padding-bottom: 10px; margin-bottom: 12px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <div style="width: 44px; height: 44px; border-radius: 10px; background: #ffffff; border: 1.5px solid #0860BC; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; padding: 2px;">
                    <img src="images/logo.png" alt="Amrit Logo" width="40" height="40" style="width: 40px !important; height: 40px !important; object-fit: contain;" onerror="this.src='/images/logo.png'">
                  </div>
                  <div>
                    <h1 style="font-size: 18px; font-weight: 900; color: #0860BC; margin: 0; line-height: 1.1; letter-spacing: 0.5px;">AMRIT MILK / અમૃત મિલ્ક ડેરી</h1>
                    <p style="font-size: 10px; font-weight: 800; color: #475569; margin: 2px 0 0 0;">ગ્રાહક દૈનિક ઓર્ડર વિતરણ અહેવાલ (Customer Order Distribution Report)</p>
                  </div>
                </div>
                <div style="text-align: right; font-size: 9.5px; font-weight: 700; color: #475569; line-height: 1.35;">
                  <div>રિપોર્ટ તારીખ: <strong style="color: #0f172a;">\${today}</strong></div>
                  <div>સમયગાળો: <strong style="color: #0f172a;">\${periodStr}</strong></div>
                  <div>શિફ્ટ: <strong style="color: #0f172a;">\${shiftFilterStr}</strong></div>
                </div>
              </div>

              <!-- 3 SUMMARY METRICS CARDS -->
              <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px;">
                <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 6px 10px; text-align: center;">
                  <span style="font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase;">કુલ એન્ટ્રી (Total Records)</span>
                  <span style="font-size: 14px; font-weight: 900; color: #0f172a; display: block; margin-top: 1px;">\${orders.length} Orders (\${expandedRows.length} Items)</span>
                </div>
                <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 6px 10px; text-align: center;">
                  <span style="font-size: 9px; font-weight: 800; color: #166534; text-transform: uppercase;">કુલ જથ્થો (Total Qty)</span>
                  <span style="font-size: 14px; font-weight: 900; color: #15803d; display: block; margin-top: 1px;">\${totalQty.toFixed(1)} Qty</span>
                </div>
                <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; padding: 6px 10px; text-align: center;">
                  <span style="font-size: 9px; font-weight: 800; color: #0369a1; text-transform: uppercase;">કુલ રકમ (Total Price)</span>
                  <span style="font-size: 14px; font-weight: 900; color: #0284c7; display: block; margin-top: 1px;">₹\${totalAmt.toFixed(2)}</span>
                </div>
              </div>
            \` : \`
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #0860BC; padding-bottom: 8px; margin-bottom: 12px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <img src="images/logo.png" alt="Amrit Logo" width="24" height="24" style="object-fit: contain;">
                  <span style="font-weight: 900; font-size: 12px; color: #0860BC;">AMRIT MILK - દૈનિક ઓર્ડર વિતરણ અહેવાલ</span>
                </div>
                <div style="font-size: 9.5px; font-weight: 700; color: #475569;">
                  Date: \${today} | Shift: \${shiftFilterStr}
                </div>
              </div>
            \`}

            <!-- TABLE -->
            <table style="width: 100%; border-collapse: collapse; font-size: 9px; border: 1.5px solid #0860BC;">
              <thead>
                <tr style="background: #0860BC; color: #ffffff; font-weight: 900; font-size: 9px; text-align: left;">
                  <th style="padding: 7px 4px; width: 26px; text-align: center; border-right: 1px solid #ffffff;">#</th>
                  <th style="padding: 7px 4px; width: 62px; text-align: center; border-right: 1px solid #ffffff;">ઓર્ડર ID</th>
                  <th style="padding: 7px 6px; width: 105px; border-right: 1px solid #ffffff;">ગ્રાહક (Customer)</th>
                  <th style="padding: 7px 4px; width: 62px; text-align: center; border-right: 1px solid #ffffff;">તારીખ</th>
                  <th style="padding: 7px 6px; width: 110px; border-right: 1px solid #ffffff;">પ્રોડક્ટ</th>
                  <th style="padding: 7px 4px; width: 36px; text-align: center; border-right: 1px solid #ffffff;">પેક</th>
                  <th style="padding: 7px 4px; width: 36px; text-align: center; border-right: 1px solid #ffffff;">ગુણક</th>
                  <th style="padding: 7px 4px; width: 52px; text-align: center; border-right: 1px solid #ffffff;">કુલ Qty</th>
                  <th style="padding: 7px 4px; width: 54px; text-align: right; border-right: 1px solid #ffffff;">ભાવ</th>
                  <th style="padding: 7px 6px; width: 64px; text-align: right; border-right: 1px solid #ffffff;">રકમ</th>
                  <th style="padding: 7px 4px; width: 44px; text-align: center; border-right: 1px solid #ffffff;">શિફ્ટ</th>
                  <th style="padding: 7px 4px; width: 42px; text-align: center;">સ્થિતિ</th>
                </tr>
              </thead>
              <tbody>
                \${trHtml}
                \${pg.isLast ? \`
                  <tr style="background: #eff6ff; font-weight: 900; font-size: 10px; border-top: 2px solid #0860BC;">
                    <td colspan="7" style="padding: 8px 6px; text-align: right; border-right: 1px solid #cbd5e1; color: #0860BC; text-transform: uppercase;">કુલ સરવાળો (GRAND TOTAL):</td>
                    <td style="padding: 8px 4px; text-align: center; border-right: 1px solid #cbd5e1; color: #0860BC;">\${totalQty.toFixed(1)} Qty</td>
                    <td style="border-right: 1px solid #cbd5e1;"></td>
                    <td style="padding: 8px 6px; text-align: right; border-right: 1px solid #cbd5e1; color: #15803d; font-size: 11px;">₹\${totalAmt.toFixed(2)}</td>
                    <td colspan="2" style="padding: 8px 4px; text-align: center; color: #64748b; font-size: 8.5px;">\${expandedRows.length} આઇટમ્સ</td>
                  </tr>
                \` : ''}
              </tbody>
            </table>
          </div>

          <!-- FOOTER -->
          <div style="border-top: 1px solid #cbd5e1; padding-top: 8px; display: flex; justify-content: space-between; align-items: center; font-size: 9px; color: #64748b; font-weight: 700; position: relative; z-index: 1;">
            <div>* આ કમ્પ્યુટરાઇઝ્ડ ઓર્ડર અહેવાલ છે. • સપોર્ટ: 9825100001</div>
            <div style="font-weight: 900; color: #0860BC;">પેજ \${pg.pageNum} of \${totalPages}</div>
            <div>અમૃત મિલ્ક ડેરી મેનેજમેન્ટ સિસ્ટમ (Amrit Milk)</div>
          </div>
        </div>
      \`;
    }).join('');

    return \`
      <div id="official-pdf-report-root" style="width: 100%; max-width: 820px; margin: 0 auto; background: transparent;">
        \${pagesHtml}
      </div>
    \`;
  }`;

  code = code.substring(0, reportStartIdx) + newOfficialReportHtml + '\n\n  ' + code.substring(reportEndIdx);
  fs.writeFileSync('frontend/public/app.js', code, 'utf8');
  console.log('✓ Successfully upgraded generateOfficialReportHtml to multi-page A4 chunking engine');
} else {
  console.warn('✗ Could not locate generateOfficialReportHtml boundaries');
}
