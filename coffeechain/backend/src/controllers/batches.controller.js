const fabricService = require('../services/fabric.service');
const { getNextBatchID } = require('../utils/dbUtils');

async function getAll(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetAllBatches');
    const { status } = req.query;
    const filtered = status ? result.filter(b => b.status === status) : result;
    res.json(filtered);
  } catch (err) { next(err); }
}

async function getByID(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetBatchByID', req.params.batchID);
    res.json(result);
  } catch (err) { next(err); }
}

async function openBatch(req, res, next) {
  try {
    const { collectionPoint } = req.body;
    if (!collectionPoint) return res.status(400).json({ error: 'MISSING_FIELDS' });

    const batchID = await getNextBatchID();
    const openDate = new Date().toISOString().split('T')[0];

    let contractID = '';
    try {
      const contract = await fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetActiveContract');
      contractID = contract.contractID || '';
    } catch {}

    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'OpenBatch',
      batchID, new Date().getFullYear().toString(), contractID, collectionPoint, openDate);
    res.status(201).json({ batchID, message: `${batchID} opened at ${collectionPoint}.` });
  } catch (err) { next(err); }
}

async function closeBatch(req, res, next) {
  try {
    const { closeDate } = req.body;
    if (!closeDate) return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'CloseBatch', req.params.batchID, closeDate);
    res.json({ message: `${req.params.batchID} closed. Record transport when ready.` });
  } catch (err) { next(err); }
}

async function recordTransport(req, res, next) {
  try {
    const { vehicleReg, departureWeightKg, departureDate, expectedArrivalDate } = req.body;
    if (!vehicleReg || !departureWeightKg || !departureDate || !expectedArrivalDate)
      return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'RecordTransport',
      req.params.batchID, vehicleReg, departureWeightKg.toString(), departureDate, expectedArrivalDate);
    res.json({ message: `Transport recorded for ${req.params.batchID}.` });
  } catch (err) { next(err); }
}

async function confirmArrival(req, res, next) {
  try {
    const { gateInWeightKg, arrivalDate } = req.body;
    if (!gateInWeightKg || !arrivalDate) return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'ConfirmBatchArrival',
      req.params.batchID, gateInWeightKg.toString(), arrivalDate);
    res.json({ message: `${req.params.batchID} arrival confirmed.` });
  } catch (err) { next(err); }
}

module.exports = { getAll, getByID, openBatch, closeBatch, recordTransport, confirmArrival };
