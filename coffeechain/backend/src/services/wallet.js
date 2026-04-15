const { Wallets } = require('fabric-network');

let walletInstance = null;

async function getWallet() {
  if (walletInstance) return walletInstance;
  const config = {
    url: process.env.COUCHDB_URL?.split('/').slice(0,3).join('/') || 'http://localhost:5984',
    requestDefaults: {
      auth: { username: 'admin', password: 'couchdb@2024' }
    }
  };
  walletInstance = await Wallets.newCouchDBWallet(config, 'fabric-wallet');
  return walletInstance;
}

module.exports = { getWallet };
