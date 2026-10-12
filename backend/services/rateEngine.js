const db = require('../db/db');

class RateEngine {
  /**
   * Find active rate chart for center, milk_type and date
   */
  static getActiveRateChart(centerId, milkType, date = new Date().toISOString().split('T')[0]) {
    const rateChart = db.get(`
      SELECT * FROM milk_rates
      WHERE center_id = ? 
        AND milk_type = ? 
        AND is_active = 1
        AND effective_from <= ?
        AND (effective_to IS NULL OR effective_to >= ?)
      ORDER BY effective_from DESC, id DESC
      LIMIT 1
    `, [centerId, milkType, date, date]);

    if (rateChart && rateChart.slabs_json) {
      try {
        rateChart.slabs = JSON.parse(rateChart.slabs_json);
      } catch (e) {
        rateChart.slabs = [];
      }
    }
    return rateChart;
  }

  /**
   * Calculate rate per liter based on rate chart, fat, and snf
   */
  static calculateRate(rateChart, fat, snf) {
    if (!rateChart) {
      // Default fallback standard rates if no chart configured
      return 42.50;
    }

    const numFat = parseFloat(fat) || 0;
    const numSnf = parseFloat(snf) || 0;

    // 1. Slab matrix lookup
    if (rateChart.rate_type === 'slab' && Array.isArray(rateChart.slabs) && rateChart.slabs.length > 0) {
      // Search matching slab: { minFat, maxFat, minSnf, maxSnf, rate }
      const matchedSlab = rateChart.slabs.find(slab => {
        const fatMatch = numFat >= slab.minFat && numFat <= slab.maxFat;
        const snfMatch = slab.minSnf !== undefined ? (numSnf >= slab.minSnf && numSnf <= slab.maxSnf) : true;
        return fatMatch && snfMatch;
      });

      if (matchedSlab && matchedSlab.rate) {
        return parseFloat(matchedSlab.rate);
      }
    }

    // 2. Formula based calculation
    if (rateChart.rate_type === 'formula') {
      const baseRate = parseFloat(rateChart.base_rate) || 40.0;
      const baseFat = parseFloat(rateChart.base_fat) || 4.0;
      const baseSnf = parseFloat(rateChart.base_snf) || 8.5;
      const fatFactor = parseFloat(rateChart.fat_rate_factor) || 6.5; // per 1.0% fat
      const snfFactor = parseFloat(rateChart.snf_rate_factor) || 3.5; // per 1.0% snf

      const fatDiff = numFat - baseFat;
      const snfDiff = numSnf - baseSnf;

      let calculated = baseRate + (fatDiff * fatFactor) + (snfDiff * snfFactor);
      if (calculated < 15.0) calculated = 15.0; // safety floor
      return Math.round(calculated * 100) / 100;
    }

    // 3. Flat rate
    return parseFloat(rateChart.base_rate) || 40.0;
  }

  /**
   * Calculate total collection amount
   */
  static calculateAmount(quantity, rate) {
    const qty = parseFloat(quantity) || 0;
    const r = parseFloat(rate) || 0;
    return Math.round(qty * r * 100) / 100;
  }

  /**
   * Helper to derive SNF from Fat and CLR: SNF = (CLR / 4) + (Fat * 0.2) + 0.36
   */
  static calculateSnfFromClr(fat, clr) {
    const f = parseFloat(fat) || 0;
    const c = parseFloat(clr) || 0;
    const snf = (c / 4) + (f * 0.2) + 0.36;
    return Math.round(snf * 100) / 100;
  }
}

module.exports = RateEngine;
