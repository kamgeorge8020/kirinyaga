const fabricService = require('../services/fabric.service');

async function recordDelivery(req, res, next) {
  try {
    const { farmerID, batchID, cherryWeightKg, deliveryDate, collectionPoint } = req.body;
    if (!farmerID || !batchID || !cherryWeightKg || !deliveryDate || !collectionPoint)
      return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'RecordDelivery',
      farmerID, batchID, cherryWeightKg.toString(), deliveryDate, collectionPoint);
    res.status(201).json({ message: 'Delivery recorded. Awaiting Mill endorsement.' });
  } catch (err) { next(err); }
}

async function getByBatch(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetDeliveriesByBatch', req.params.batchID, '50', '');
    res.json(result);
  } catch (err) { next(err); }
}

async function getByFarmer(req, res, next) {
  try {
    const { farmerID } = req.params;
    if (req.user.role === 'farmer' && req.user.farmerID !== farmerID)
      return res.status(403).json({ error: 'FORBIDDEN' });
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetDeliveriesByFarmer', farmerID, '50', '');
    res.json(result);
  } catch (err) { next(err); }
}

async function confirmReceipt(req, res, next) {
  try {
    const { deliveryDate } = req.body;
    if (!deliveryDate) return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'ConfirmDeliveryReceipt', req.params.batchID, deliveryDate);
    res.json({ message: `Physical delivery confirmed for ${req.params.batchID}.` });
  } catch (err) { next(err); }
}

module.exports = { recordDelivery, getByBatch, getByFarmer, confirmReceipt };
