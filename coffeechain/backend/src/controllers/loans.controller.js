const fabricService = require('../services/fabric.service');

async function disburse(req, res, next) {
  try {
    const { farmerID, amountKES } = req.body;
    if (!farmerID || !amountKES) return res.status(400).json({ error: 'MISSING_FIELDS' });
    const disbursementDate = new Date().toISOString().split('T')[0];
    await fabricService.submitTransaction(req.user.username, 'trade-finance', 'tradefinance', 'RecordLoanDisbursement',
      farmerID, amountKES.toString(), disbursementDate, 'Credit assessment based on delivery history');
    res.status(201).json({ message: `Loan of KES ${amountKES} disbursed to ${farmerID}.` });
  } catch (err) { next(err); }
}

async function getActive(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetActiveLoans');
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { disburse, getActive };
