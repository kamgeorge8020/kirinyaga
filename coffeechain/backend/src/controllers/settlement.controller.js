const fabricService = require('../services/fabric.service');
const { getPendingEndorsementsDB } = require('../utils/dbUtils');

async function getPreview(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetSettlementPreview');
    res.json(result);
  } catch (err) { next(err); }
}

async function approve(req, res, next) {
  try {
    const signerMSP = req.user.mspID;
    const db = await getPendingEndorsementsDB();
    const docID = 'endorsement:SETTLEMENT:ApproveSettlement';

    let doc;
    try { doc = await db.get(docID); } catch {
      doc = { _id: docID, transactionType: 'ApproveSettlement', entityID: 'SETTLEMENT',
        required: ['CoopMSP', 'BankMSP', 'GovtMSP'],
        collected: { CoopMSP: null, BankMSP: null, GovtMSP: null },
        status: 'PENDING', createdAt: new Date().toISOString() };
    }

    if (doc.collected[signerMSP]) return res.status(409).json({ error: 'ALREADY_SIGNED' });
    doc.collected[signerMSP] = { username: req.user.username, signedAt: new Date().toISOString() };
    await db.insert(doc);

    const collected = doc.required.filter(m => doc.collected[m] !== null);
    if (collected.length < doc.required.length) {
      return res.json({ status: 'PENDING', signaturesCollected: collected.length, signaturesRequired: doc.required.length });
    }

    await fabricService.submitTransaction(req.user.username, 'trade-finance', 'tradefinance', 'ApproveSettlement', 'SEASON-2024');
    doc.status = 'COMMITTED';
    await db.insert(doc);
    res.json({ status: 'APPROVED', message: 'Settlement approved. Bank Officer can now release payments.' });
  } catch (err) { next(err); }
}

module.exports = { getPreview, approve };
