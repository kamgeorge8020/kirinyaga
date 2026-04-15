const fabricService = require('../services/fabric.service');
const { getPendingEndorsementsDB, getNextContractID } = require('../utils/dbUtils');

async function createContract(req, res, next) {
  try {
    const { seasonID, buyerName, startDate, endDate, minVolumeKg, maxVolumeKg } = req.body;
    if (!seasonID || !buyerName || !startDate || !endDate || !minVolumeKg || !maxVolumeKg)
      return res.status(400).json({ error: 'MISSING_FIELDS' });
    const contractID = await getNextContractID();
    await fabricService.submitTransaction(req.user.username, 'trade-finance', 'tradefinance', 'CreateSeasonContract',
      contractID, seasonID, buyerName, startDate, endDate, minVolumeKg.toString(), maxVolumeKg.toString());
    res.status(201).json({ contractID, status: 'DRAFT' });
  } catch (err) { next(err); }
}

async function signContract(req, res, next) {
  try {
    const { contractID } = req.params;
    const signerMSP = req.user.mspID;
    const db = await getPendingEndorsementsDB();
    const docID = `endorsement:${contractID}:SignSeasonContract`;

    let doc;
    try { doc = await db.get(docID); } catch {
      doc = { _id: docID, transactionType: 'SignSeasonContract', entityID: contractID,
        required: ['CoopMSP', 'BuyerMSP', 'GovtMSP'],
        collected: { CoopMSP: null, BuyerMSP: null, GovtMSP: null },
        status: 'PENDING', createdAt: new Date().toISOString() };
    }

    if (doc.collected[signerMSP]) return res.status(409).json({ error: 'ALREADY_SIGNED' });
    doc.collected[signerMSP] = { username: req.user.username, signedAt: new Date().toISOString() };
    await db.insert(doc);

    const collected = doc.required.filter(m => doc.collected[m] !== null);
    if (collected.length < doc.required.length) {
      return res.json({ status: 'PENDING', signaturesCollected: collected.length,
        signaturesRequired: doc.required.length, signed: collected,
        pending: doc.required.filter(m => !doc.collected[m]) });
    }

    await fabricService.submitTransaction(req.user.username, 'trade-finance', 'tradefinance', 'SignSeasonContract', contractID);
    doc.status = 'COMMITTED';
    await db.insert(doc);
    res.json({ status: 'ACTIVE', message: 'Contract signed. All 3 signatures collected. Contract is now ACTIVE.' });
  } catch (err) { next(err); }
}

async function getActive(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetActiveContract');
    res.json(result);
  } catch (err) { next(err); }
}

async function getByID(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'trade-finance', 'tradefinance', 'GetContractByID', req.params.contractID);
    res.json(result);
  } catch (err) { next(err); }
}

async function completeContract(req, res, next) {
  try {
    const { contractID } = req.params;
    const signerMSP = req.user.mspID;
    const db = await getPendingEndorsementsDB();
    const docID = `endorsement:${contractID}:SignContractCompletion`;

    let doc;
    try { doc = await db.get(docID); } catch {
      doc = { _id: docID, transactionType: 'SignContractCompletion', entityID: contractID,
        required: ['CoopMSP', 'BuyerMSP', 'GovtMSP'],
        collected: { CoopMSP: null, BuyerMSP: null, GovtMSP: null },
        status: 'PENDING', createdAt: new Date().toISOString() };
    }

    if (doc.collected[signerMSP]) return res.status(409).json({ error: 'ALREADY_SIGNED' });
    doc.collected[signerMSP] = { username: req.user.username, signedAt: new Date().toISOString() };
    await db.insert(doc);

    const collected = doc.required.filter(m => doc.collected[m] !== null);
    if (collected.length < doc.required.length) {
      return res.json({ status: 'PENDING', signaturesCollected: collected.length, signaturesRequired: doc.required.length });
    }

    await fabricService.submitTransaction(req.user.username, 'trade-finance', 'tradefinance', 'SignContractCompletion', contractID);
    doc.status = 'COMMITTED';
    await db.insert(doc);
    res.json({ status: 'COMPLETED', message: 'Contract completion signed by all parties.' });
  } catch (err) { next(err); }
}

module.exports = { createContract, signContract, getActive, getByID, completeContract };
