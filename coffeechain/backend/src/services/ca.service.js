const FabricCAServices = require('fabric-ca-client');
const { getWallet } = require('./wallet');
const fs = require('fs');
const path = require('path');

function buildCAClient(mspId) {
  const CRYPTO_PATH = process.env.FABRIC_CRYPTO_PATH;
  const CA_CONFIG = {
    CoopMSP:  { url: 'https://localhost:7054',  caName: 'ca.coop.kirinyaga.co.ke',  tlsCertPath: path.join(CRYPTO_PATH, 'peerOrganizations/coop.kirinyaga.co.ke/ca/ca.coop.kirinyaga.co.ke-cert.pem') },
    MillMSP:  { url: 'https://localhost:8054',  caName: 'ca.mill.kirinyaga.co.ke',  tlsCertPath: path.join(CRYPTO_PATH, 'peerOrganizations/mill.kirinyaga.co.ke/ca/ca.mill.kirinyaga.co.ke-cert.pem') },
    BuyerMSP: { url: 'https://localhost:9054',  caName: 'ca.buyer.kirinyaga.co.ke', tlsCertPath: path.join(CRYPTO_PATH, 'peerOrganizations/buyer.kirinyaga.co.ke/ca/ca.buyer.kirinyaga.co.ke-cert.pem') },
    GovtMSP:  { url: 'https://localhost:10054', caName: 'ca.govt.kirinyaga.co.ke',  tlsCertPath: path.join(CRYPTO_PATH, 'peerOrganizations/govt.kirinyaga.co.ke/ca/ca.govt.kirinyaga.co.ke-cert.pem') },
    BankMSP:  { url: 'https://localhost:11054', caName: 'ca.bank.kirinyaga.co.ke',  tlsCertPath: path.join(CRYPTO_PATH, 'peerOrganizations/bank.kirinyaga.co.ke/ca/ca.bank.kirinyaga.co.ke-cert.pem') },
  };
  const cfg = CA_CONFIG[mspId];
  const tlsCert = fs.readFileSync(cfg.tlsCertPath);
  return new FabricCAServices(cfg.url, { trustedRoots: [tlsCert], verify: false }, cfg.caName);
}

async function enrollUser(username, password, mspId) {
  const wallet = await getWallet();
  const caClient = buildCAClient(mspId);
  const enrollment = await caClient.enroll({ enrollmentID: username, enrollmentSecret: password });
  const identity = {
    credentials: { certificate: enrollment.certificate, privateKey: enrollment.key.toBytes() },
    mspId,
    type: 'X.509',
  };
  await wallet.put(username, identity);
  return identity;
}

async function registerAndEnrolFarmer(farmerID, secret, adminUsername) {
  const wallet = await getWallet();
  const caClient = buildCAClient('CoopMSP');
  const adminIdentity = await wallet.get(adminUsername);
  if (!adminIdentity) throw new Error('ADMIN_NOT_ENROLLED');

  const provider = wallet.getProviderRegistry().getProvider(adminIdentity.type);
  const adminUser = await provider.getUserContext(adminIdentity, adminUsername);

  await caClient.register({
    affiliation: 'coop',
    enrollmentID: farmerID,
    role: 'client',
    attrs: [
      { name: 'role', value: 'farmer', ecert: true },
      { name: 'farmerID', value: farmerID, ecert: true },
    ],
  }, adminUser);

  const enrollment = await caClient.enroll({
    enrollmentID: farmerID,
    enrollmentSecret: secret,
    attr_reqs: [{ name: 'role', optional: false }, { name: 'farmerID', optional: false }],
  });

  const identity = {
    credentials: { certificate: enrollment.certificate, privateKey: enrollment.key.toBytes() },
    mspId: 'CoopMSP',
    type: 'X.509',
  };
  await wallet.put(farmerID, identity);
  return identity;
}

module.exports = { enrollUser, registerAndEnrolFarmer, buildCAClient };
