const fabricService = require('../services/fabric.service');

async function getAvailable(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetAvailableBatches');
    res.json(result);
  } catch (err) { next(err); }
}

async function submitOffer(req, res, next) {
  try {
    const { batchID, aaOfferPrice, abOfferPrice, cOfferPrice } = req.body;
    if (!batchID || !aaOfferPrice || !abOfferPrice || !cOfferPrice)
      return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'SubmitPurchaseOffer',
      batchID, aaOfferPrice.toString(), abOfferPrice.toString(), cOfferPrice.toString());
    res.status(201).json({ message: `Offer submitted for ${batchID}.` });
  } catch (err) { next(err); }
}

async function getMyPurchases(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetPurchasesByBuyer');
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { getAvailable, submitOffer, getMyPurchases };
