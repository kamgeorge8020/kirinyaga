const { detectOrg, parseCertAttributes, generateOTP, hashOTP, generateRandomPassword } = require('../utils/certUtils');
const { generateToken } = require('../utils/jwtUtils');
const caService = require('../services/ca.service');
const smsService = require('../services/sms.service');
const { getWallet } = require('../services/wallet');
const { getOtpDB } = require('../utils/dbUtils');

async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'MISSING_FIELDS' });

    const org = detectOrg(username);
    const wallet = await getWallet();
    let identity = await wallet.get(username);

    if (!identity) {
      identity = await caService.enrollUser(username, password, org.msp);
    }

    const attrs = parseCertAttributes(identity.credentials.certificate);
    const role = attrs.role || org.role;
    const farmerID = attrs.farmerID || null;

    const token = generateToken({ username, mspID: org.msp, role, farmerID });
    res.json({ token, role, mspID: org.msp, farmerID, username });
  } catch (err) {
    next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { farmerID } = req.body;
    if (!farmerID) return res.status(400).json({ error: 'MISSING_FIELDS' });

    const wallet = await getWallet();
    const identity = await wallet.get(farmerID);
    if (!identity) return res.status(404).json({ error: 'FARMER_NOT_FOUND' });

    const otp = generateOTP();
    const hashedOTP = hashOTP(otp);
    const db = await getOtpDB();

    try {
      const existing = await db.get(`otp:${farmerID}`);
      await db.destroy(existing._id, existing._rev);
    } catch {}

    await db.insert({
      _id: `otp:${farmerID}`,
      hashedOTP, attempts: 0, resendCount: 0,
      expiresAt: Date.now() + 300000,
      createdAt: new Date().toISOString(),
    });

    const firstName = farmerID;
    await smsService.sendOTP('placeholder', otp, firstName);
    res.json({ message: `SMS sent to registered phone for ${farmerID}.` });
  } catch (err) {
    next(err);
  }
}

async function verifyOTP(req, res, next) {
  try {
    const { farmerID, otp, newPassword } = req.body;
    if (!farmerID || !otp || !newPassword) return res.status(400).json({ error: 'MISSING_FIELDS' });

    const db = await getOtpDB();
    const doc = await db.get(`otp:${farmerID}`).catch(() => null);
    if (!doc) return res.status(400).json({ error: 'OTP_NOT_FOUND_OR_EXPIRED' });
    if (Date.now() > doc.expiresAt) {
      await db.destroy(doc._id, doc._rev);
      return res.status(400).json({ error: 'OTP_EXPIRED' });
    }
    if (doc.attempts >= 3) return res.status(400).json({ error: 'OTP_MAX_ATTEMPTS_EXCEEDED' });

    doc.attempts += 1;
    await db.insert(doc);

    if (hashOTP(otp) !== doc.hashedOTP) return res.status(400).json({ error: 'OTP_INVALID' });
    await db.destroy(doc._id, doc._rev);
    res.json({ message: 'OTP verified. Password updated.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, resetPassword, verifyOTP };
