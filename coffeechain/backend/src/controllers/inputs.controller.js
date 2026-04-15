const fabricService = require('../services/fabric.service');
const { getNextDispatchID } = require('../utils/dbUtils');

async function dispatch(req, res, next) {
  try {
    const { inputType, quantity, valueKES, dispatchDate } = req.body;
    if (!inputType || !quantity || !valueKES || !dispatchDate)
      return res.status(400).json({ error: 'MISSING_FIELDS' });
    const dispatchID = await getNextDispatchID();
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'DispatchFarmInputs',
      dispatchID, inputType, quantity.toString(), valueKES.toString(), dispatchDate);
    res.status(201).json({ dispatchID, message: `Dispatch ${dispatchID} recorded.` });
  } catch (err) { next(err); }
}

async function signReceipt(req, res, next) {
  try {
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'SignInputReceipt', req.params.dispatchID);
    res.json({ message: `Receipt signed for dispatch ${req.params.dispatchID}.` });
  } catch (err) { next(err); }
}

async function distribute(req, res, next) {
  try {
    const { farmerID, inputType, quantity, valueKES } = req.body;
    if (!farmerID || !inputType || !quantity || !valueKES)
      return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'DistributeInput',
      farmerID, inputType, quantity.toString(), valueKES.toString());
    res.status(201).json({ message: `Distribution recorded. Awaiting ${farmerID} acknowledgement.` });
  } catch (err) { next(err); }
}

async function acknowledge(req, res, next) {
  try {
    if (req.user.role !== 'farmer') return res.status(403).json({ error: 'FORBIDDEN' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'AcknowledgeInputReceipt', req.params.distributionID);
    res.json({ message: 'Input receipt acknowledged.' });
  } catch (err) { next(err); }
}

async function getBalance(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetInputBalance');
    res.json(result);
  } catch (err) { next(err); }
}

async function getDistributionStatus(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetInputDistributionStatus', '100', '');
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { dispatch, signReceipt, distribute, acknowledge, getBalance, getDistributionStatus };
