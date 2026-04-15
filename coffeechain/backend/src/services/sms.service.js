const AfricasTalking = require('africastalking');

const AT = AfricasTalking({
  apiKey: process.env.AFRICAS_TALKING_API_KEY,
  username: process.env.AFRICAS_TALKING_USERNAME,
});

const sms = AT.SMS;

async function sendOTP(phoneNumber, otp, farmerFirstName) {
  const message = `Habari ${farmerFirstName}! Msimbo wako: ${otp}. Utaisha dakika 5. Kahawa ya Kirinyaga.`;
  try {
    await sms.send({ to: [phoneNumber], message, from: 'KIRINYAGA' });
  } catch (err) {
    console.error('[SMS] Failed to send OTP:', err.message);
  }
}

async function sendFirstPassword(phoneNumber, farmerFirstName, farmerID, password) {
  const message = `Habari ${farmerFirstName}! Nambari yako ya mkulima: ${farmerID}. Nenosiri: ${password}. Mfumo wa kahawa - Kirinyaga.`;
  try {
    await sms.send({ to: [phoneNumber], message, from: 'KIRINYAGA' });
  } catch (err) {
    console.error('[SMS] Failed to send first password:', err.message);
  }
}

module.exports = { sendOTP, sendFirstPassword };
