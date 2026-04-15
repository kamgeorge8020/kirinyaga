const fabricService = require('../services/fabric.service');

async function recordStage(req, res, next) {
  try {
    const { batchID, stage, inputWeightKg, outputWeightKg, stageDate,
            moisturePercent = '', dryingMethod = '', aaKg = '', abKg = '', cKg = '', wasteKg = '' } = req.body;
    if (!batchID || !stage || !inputWeightKg || !outputWeightKg || !stageDate)
      return res.status(400).json({ error: 'MISSING_FIELDS' });
    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'RecordProcessingStage',
      batchID, stage, inputWeightKg.toString(), outputWeightKg.toString(), stageDate,
      moisturePercent.toString(), dryingMethod, aaKg.toString(), abKg.toString(), cKg.toString(), wasteKg.toString());
    res.status(201).json({ message: `Processing stage ${stage} recorded for ${batchID}.` });
  } catch (err) { next(err); }
}

async function getHistory(req, res, next) {
  try {
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetProcessingStages', req.params.batchID);
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { recordStage, getHistory };
