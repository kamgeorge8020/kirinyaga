const fabricService = require('../services/fabric.service');

async function triggerPayment(req, res, next) {
  try {
    const { batchID, totalAmountKES } = req.body;
    if (!batchID || !totalAmountKES) return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'trade-finance', 'tradefinance', 'TriggerPayment',
      batchID, totalAmountKES.toString());
    res.json({ message: `Payment of KES ${totalAmountKES} triggered to Bank for ${batchID}.` });
  } catch (err) { next(err); }
}

async function getFarmerShares(req, res, next) {
  try {
    const { farmerID = '' } = req.query;
    const result = await fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetFarmerPaymentCalculation', farmerID);
    res.json(result);
  } catch (err) { next(err); }
}

async function getBuyerPayments(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetBuyerPayments');
    res.json(result);
  } catch (err) { next(err); }
}

async function releaseAll(req, res, next) {
  try {
    const settlement = await fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetSettlementApprovalStatus');
    if (settlement.status !== 'APPROVED')
      return res.status(403).json({ error: 'SETTLEMENT_NOT_APPROVED', detail: settlement });

    const unlinked = await fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetUnlinkedFarmers');
    if (unlinked && unlinked.length > 0)
      return res.status(400).json({ error: 'UNLINKED_PAYMENT_ACCOUNTS', farmers: unlinked });

    const payouts = await fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetFinalPayouts');
    const paymentResults = payouts.map(p => ({
      farmerID: p.farmerID, amountKES: p.netPayoutKES,
      paymentMethod: 'M-PESA', maskedDestination: '****',
      transactionReference: `KIRINYAGA-${p.farmerID}-${Date.now()}`,
    }));

    await fabricService.submitTransaction(req.user.username, 'trade-finance', 'tradefinance', 'ReleaseSeasonPayments',
      JSON.stringify(paymentResults));
    res.json({ message: `Season payments released to all ${payouts.length} farmers.`, paymentResults });
  } catch (err) { next(err); }
}

module.exports = { triggerPayment, getFarmerShares, getBuyerPayments, releaseAll };
