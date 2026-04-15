const nano = require('nano')({
  url: 'http://localhost:5984',
  requestDefaults: {
    auth: { username: 'admin', password: 'couchdb@2024' }
  }
});

async function getDB(dbName) {
  try {
    await nano.db.get(dbName);
  } catch {
    await nano.db.create(dbName);
  }
  return nano.use(dbName);
}

let pendingEndorsementsDB = null;
let otpDB = null;
let sequenceDB = null;

async function getPendingEndorsementsDB() {
  if (!pendingEndorsementsDB) pendingEndorsementsDB = await getDB('pending-endorsements');
  return pendingEndorsementsDB;
}

async function getOtpDB() {
  if (!otpDB) otpDB = await getDB('otp-store');
  return otpDB;
}

async function getSequenceDB() {
  if (!sequenceDB) sequenceDB = await getDB('sequences');
  return sequenceDB;
}

async function getNextSequence(name) {
  const db = await getSequenceDB();
  try {
    const doc = await db.get(name);
    doc.value += 1;
    await db.insert(doc);
    return doc.value;
  } catch {
    await db.insert({ _id: name, value: 1 });
    return 1;
  }
}

async function getNextFarmerID() {
  const seq = await getNextSequence('farmerID');
  return `F-${String(seq).padStart(3, '0')}`;
}

async function getNextBatchID() {
  const seq = await getNextSequence('batchID');
  return `BATCH-${String(seq).padStart(3, '0')}`;
}

async function getNextDispatchID() {
  const seq = await getNextSequence('dispatchID');
  return `DISP-${String(seq).padStart(3, '0')}`;
}

async function getNextContractID() {
  const seq = await getNextSequence('contractID');
  const year = new Date().getFullYear();
  return `CONTRACT-${year}-${String(seq).padStart(3, '0')}`;
}

module.exports = {
  getPendingEndorsementsDB, getOtpDB,
  getNextFarmerID, getNextBatchID, getNextDispatchID, getNextContractID,
};
