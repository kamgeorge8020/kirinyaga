const { Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');

require('dotenv').config();

const CRYPTO = process.env.FABRIC_CRYPTO_PATH;

const OPERATORS = [
  { username: 'coop_clerk',    mspId: 'CoopMSP',  org: 'coop.kirinyaga.co.ke' },
  { username: 'mill_operator', mspId: 'MillMSP',  org: 'mill.kirinyaga.co.ke' },
  { username: 'buyer_agent',   mspId: 'BuyerMSP', org: 'buyer.kirinyaga.co.ke' },
  { username: 'govt_officer',  mspId: 'GovtMSP',  org: 'govt.kirinyaga.co.ke' },
  { username: 'bank_officer',  mspId: 'BankMSP',  org: 'bank.kirinyaga.co.ke' },
];

async function main() {
  const config = {
    url: 'http://localhost:5984',
    requestDefaults: {
      auth: { username: 'admin', password: 'couchdb@2024' }
    }
  };

  const wallet = await Wallets.newCouchDBWallet(config, 'fabric-wallet');

  for (const op of OPERATORS) {
    const userPath = path.join(CRYPTO, 'peerOrganizations', op.org, 'users', `Admin@${op.org}`);
    const certDir = path.join(userPath, 'msp', 'signcerts');
    const keyDir  = path.join(userPath, 'msp', 'keystore');

    const certFile = fs.readdirSync(certDir)[0];
    const keyFile  = fs.readdirSync(keyDir)[0];

    const certificate = fs.readFileSync(path.join(certDir, certFile)).toString();
    const privateKey  = fs.readFileSync(path.join(keyDir, keyFile)).toString();

    const identity = {
      credentials: { certificate, privateKey },
      mspId: op.mspId,
      type: 'X.509',
    };

    await wallet.put(op.username, identity);
    console.log(`Loaded into wallet: ${op.username} (${op.mspId})`);
  }
  console.log('All operators loaded into wallet.');
  process.exit(0);
}

main().catch(err => { console.error(err.message); process.exit(1); });
