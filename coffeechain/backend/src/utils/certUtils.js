const crypto = require('crypto');

function detectOrg(username) {
  if (username.startsWith('coop_'))  return { msp: 'CoopMSP',  caPort: 7054,  role: 'clerk' };
  if (username.startsWith('mill_'))  return { msp: 'MillMSP',  caPort: 8054,  role: 'operator' };
  if (username.startsWith('buyer_')) return { msp: 'BuyerMSP', caPort: 9054,  role: 'agent' };
  if (username.startsWith('govt_'))  return { msp: 'GovtMSP',  caPort: 10054, role: 'officer' };
  if (username.startsWith('bank_'))  return { msp: 'BankMSP',  caPort: 11054, role: 'officer' };
  if (username.startsWith('F-'))     return { msp: 'CoopMSP',  caPort: 7054,  role: 'farmer' };
  throw new Error('UNKNOWN_USERNAME_PREFIX');
}

function parseCertAttributes(certificate) {
  try {
    const roleMatch = certificate.match(/role[^:]*:\s*([a-z]+)/i);
    const farmerIDMatch = certificate.match(/farmerID[^:]*:\s*(F-\d+)/i);
    return {
      role: roleMatch ? roleMatch[1].toLowerCase() : null,
      farmerID: farmerIDMatch ? farmerIDMatch[1] : null,
    };
  } catch {
    return { role: null, farmerID: null };
  }
}

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashOTP(otp) {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

function generateRandomPassword() {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
}

module.exports = { detectOrg, parseCertAttributes, generateOTP, hashOTP, generateRandomPassword };
