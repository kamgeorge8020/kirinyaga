const fabricService = require('../services/fabric.service');
const caService = require('../services/ca.service');
const smsService = require('../services/sms.service');
const { generateRandomPassword } = require('../utils/certUtils');
const { getNextFarmerID } = require('../utils/dbUtils');

async function getAll(req, res, next) {
  try {
    const { search = '', collectionPoint = '' } = req.query;
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'QueryFarmersByFilter', search, collectionPoint);
    res.json(result);
  } catch (err) { next(err); }
}

async function getByID(req, res, next) {
  try {
    const { farmerID } = req.params;
    if (req.user.role === 'farmer' && req.user.farmerID !== farmerID)
      return res.status(403).json({ error: 'FORBIDDEN' });
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetFarmerByID', farmerID);
    res.json(result);
  } catch (err) { next(err); }
}

async function registerFarmer(req, res, next) {
  try {
    const { fullName, nationalID, phoneNumber, location, farmSizeHa, collectionPoint } = req.body;
    if (!fullName || !nationalID || !phoneNumber || !location || !farmSizeHa || !collectionPoint)
      return res.status(400).json({ error: 'MISSING_FIELDS' });

    const farmerID = await getNextFarmerID();
    const registrationDate = new Date().toISOString().split('T')[0];

    await fabricService.submitTransaction(req.user.username, 'main-supplychain', 'supplychain', 'RegisterFarmer',
      farmerID, fullName, nationalID, phoneNumber, location, farmSizeHa.toString(), collectionPoint, registrationDate);

    const firstPassword = generateRandomPassword();
    await caService.registerAndEnrolFarmer(farmerID, firstPassword, req.user.username);

    const firstName = fullName.split(' ')[0];
    await smsService.sendFirstPassword(phoneNumber, firstName, farmerID, firstPassword);

    res.status(201).json({ farmerID, message: `Farmer ${farmerID} registered. SMS sent to ${phoneNumber}.` });
  } catch (err) { next(err); }
}

async function getDeliveryHistory(req, res, next) {
  try {
    const { farmerID } = req.params;
    const result = await fabricService.evaluateTransaction(req.user.username, 'main-supplychain', 'supplychain', 'GetFarmerDeliveryHistory', farmerID);
    res.json(result);
  } catch (err) { next(err); }
}

module.exports = { getAll, getByID, registerFarmer, getDeliveryHistory };
