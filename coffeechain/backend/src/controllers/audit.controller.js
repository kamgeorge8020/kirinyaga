const fabricService = require('../services/fabric.service');

async function getFarmerAuditTrail(req, res, next) {
  try {
    const { farmerID } = req.params;
    if (req.user.role === 'farmer' && req.user.farmerID !== farmerID)
      return res.status(403).json({ error: 'FORBIDDEN' });

    const [supplyEvents, financeEvents] = await Promise.all([
      fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetFarmerAuditTrail', farmerID),
      fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetFarmerAuditTrail', farmerID),
    ]);

    const all = [...(supplyEvents || []), ...(financeEvents || [])]
      .sort((a, b) => (b.blockNumber || 0) - (a.blockNumber || 0));
    res.json(all);
  } catch (err) { next(err); }
}

async function getTaxExport(req, res, next) {
  try {
    const records = await fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetTaxRecords');
    const rows = [['batchID', 'grossKES', 'taxRate', 'taxCollected', 'date', 'status']];
    for (const r of (records || [])) {
      rows.push([r.batchID, r.grossKES, r.taxRate, r.taxCollected, r.date, r.status]);
    }
    const csv = rows.map(r => r.join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=tax-records.csv');
    res.send(csv);
  } catch (err) { next(err); }
}

async function getCoopDailyStats(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetCoopDailyStats');
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { getFarmerAuditTrail, getTaxExport, getCoopDailyStats };
