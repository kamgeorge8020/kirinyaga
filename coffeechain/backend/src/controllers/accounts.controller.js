const fabricService = require('../services/fabric.service');

async function registerAccount(req, res, next) {
  try {
    const { farmerID, paymentMethod, accountNumber } = req.body;
    if (!farmerID || !paymentMethod || !accountNumber)
      return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'trade-finance', 'tradefinance', 'RegisterFarmerAccount',
      farmerID, paymentMethod, accountNumber);
    res.status(201).json({ message: `Payment account registered for ${farmerID}.` });
  } catch (err) { next(err); }
}

async function getAll(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetFarmerAccounts');
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { registerAccount, getAll };
