const fabricService = require('../services/fabric.service');

async function assignGrade(req, res, next) {
  try {
    const { batchID, overallGrade, moisturePercent, defectPercent } = req.body;
    if (!batchID || !overallGrade || moisturePercent === undefined || defectPercent === undefined)
      return res.status(400).json({ error: 'MISSING_FIELDS' });
    if (parseFloat(moisturePercent) > 12.5) return res.status(400).json({ error: 'MOISTURE_EXCEEDS_MAX' });
    if (parseFloat(defectPercent) > 5.0) return res.status(400).json({ error: 'DEFECT_EXCEEDS_MAX' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'AssignGrade',
      batchID, overallGrade, moisturePercent.toString(), defectPercent.toString());
    res.status(201).json({ message: `Grade assigned for ${batchID}. Certificate pending County Govt.` });
  } catch (err) { next(err); }
}

async function getCertificates(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetCertificates');
    res.json(result);
  } catch (err) { next(err); }
}

async function endorseGrade(req, res, next) {
  try {
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'EndorseGrade', req.params.batchID);
    res.json({ message: `Grade endorsed for ${req.params.batchID}.` });
  } catch (err) { next(err); }
}

async function endorseCertificate(req, res, next) {
  try {
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'EndorseCertificate', req.params.certID);
    res.json({ message: `Certificate ${req.params.certID} activated.` });
  } catch (err) { next(err); }
}

async function endorsePurchase(req, res, next) {
  try {
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'EndorsePurchase', req.params.batchID);
    res.json({ message: `Purchase endorsed for ${req.params.batchID}.` });
  } catch (err) { next(err); }
}

async function flagOutturn(req, res, next) {
  try {
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'FlagOutturnInvestigation', req.params.batchID, reason);
    res.json({ message: `Outturn investigation flagged for ${req.params.batchID}.` });
  } catch (err) { next(err); }
}

module.exports = { assignGrade, getCertificates, endorseGrade, endorseCertificate, endorsePurchase, flagOutturn };
