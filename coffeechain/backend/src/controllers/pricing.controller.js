const fabricService = require('../services/fabric.service');

async function setFloorPrice(req, res, next) {
  try {
    const { aaFloor, abFloor, cFloor, effectiveDate, reason } = req.body;
    if (!aaFloor || !abFloor || !cFloor || !effectiveDate || !reason)
      return res.status(400).json({ error: 'MISSING_FIELDS' });
    if (parseFloat(abFloor) >= parseFloat(aaFloor))
      return res.status(400).json({ error: 'INVALID_FLOOR_PRICES', message: 'AB must be less than AA' });
    if (parseFloat(cFloor) >= parseFloat(abFloor))
      return res.status(400).json({ error: 'INVALID_FLOOR_PRICES', message: 'C must be less than AB' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'SetFloorPrice',
      aaFloor.toString(), abFloor.toString(), cFloor.toString(), effectiveDate, reason);
    res.json({ message: 'Floor prices updated.' });
  } catch (err) { next(err); }
}

async function writeNCEPrice(req, res, next) {
  try {
    const { nceAA, nceAB = '', nceC = '', readingDate, sourceNotes = '' } = req.body;
    if (!nceAA || !readingDate) return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'WriteNCEPrice',
      nceAA.toString(), nceAB.toString(), nceC.toString(), readingDate, sourceNotes);
    res.json({ message: 'NCE price recorded.' });
  } catch (err) { next(err); }
}

async function updateDeductionRate(req, res, next) {
  try {
    const { rateType, newRate, reason, effectiveDate } = req.body;
    if (!rateType || !newRate || !reason || !effectiveDate)
      return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'UpdateDeductionRate',
      rateType, newRate.toString(), reason, effectiveDate);
    res.json({ message: `Deduction rate for ${rateType} updated.` });
  } catch (err) { next(err); }
}

async function getRates(req, res, next) {
  try {
    const [deductions, floor] = await Promise.all([
      fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetDeductionRates'),
      fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetCurrentFloorPrices').catch(() => null),
    ]);
    res.json({ deductions, floor });
  } catch (err) { next(err); }
}

async function getNCEHistory(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetNCEHistory');
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { setFloorPrice, writeNCEPrice, updateDeductionRate, getRates, getNCEHistory };
