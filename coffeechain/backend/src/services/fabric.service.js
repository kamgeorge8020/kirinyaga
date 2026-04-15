const grpc = require('@grpc/grpc-js');
const { connect, signers } = require('@hyperledger/fabric-gateway');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { getWallet } = require('./wallet');

function getOrgConfig() {
  const CRYPTO_PATH = process.env.FABRIC_CRYPTO_PATH;
  return {
    CoopMSP: {
      peerEndpoint: 'peer0.coop.kirinyaga.co.ke:7051',
      peerHostname: 'peer0.coop.kirinyaga.co.ke',
      tlsCertPath: path.join(CRYPTO_PATH, 'peerOrganizations/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt'),
    },
    MillMSP: {
      peerEndpoint: 'peer0.mill.kirinyaga.co.ke:7051',
      peerHostname: 'peer0.mill.kirinyaga.co.ke',
      tlsCertPath: path.join(CRYPTO_PATH, 'peerOrganizations/mill.kirinyaga.co.ke/peers/peer0.mill.kirinyaga.co.ke/tls/ca.crt'),
    },
    BuyerMSP: {
      peerEndpoint: 'peer0.buyer.kirinyaga.co.ke:7051',
      peerHostname: 'peer0.buyer.kirinyaga.co.ke',
      tlsCertPath: path.join(CRYPTO_PATH, 'peerOrganizations/buyer.kirinyaga.co.ke/peers/peer0.buyer.kirinyaga.co.ke/tls/ca.crt'),
    },
    GovtMSP: {
      peerEndpoint: 'peer0.govt.kirinyaga.co.ke:7051',
      peerHostname: 'peer0.govt.kirinyaga.co.ke',
      tlsCertPath: path.join(CRYPTO_PATH, 'peerOrganizations/govt.kirinyaga.co.ke/peers/peer0.govt.kirinyaga.co.ke/tls/ca.crt'),
    },
    BankMSP: {
      peerEndpoint: 'peer0.bank.kirinyaga.co.ke:7051',
      peerHostname: 'peer0.bank.kirinyaga.co.ke',
      tlsCertPath: path.join(CRYPTO_PATH, 'peerOrganizations/bank.kirinyaga.co.ke/peers/peer0.bank.kirinyaga.co.ke/tls/ca.crt'),
    },
  };
}

async function newGrpcConnection(mspId) {
  const orgCfg = getOrgConfig()[mspId];
  const tlsRootCert = fs.readFileSync(orgCfg.tlsCertPath);
  const tlsCredentials = grpc.credentials.createSsl(tlsRootCert);
  return new grpc.Client(orgCfg.peerEndpoint, tlsCredentials, {
    'grpc.ssl_target_name_override': orgCfg.peerHostname,
    'grpc.max_receive_message_length': 50 * 1024 * 1024,
    'grpc.max_send_message_length': 50 * 1024 * 1024,
  });
}

async function buildGateway(username) {
  const wallet = await getWallet();
  const storedIdentity = await wallet.get(username);
  if (!storedIdentity) throw new Error('USER_NOT_ENROLLED');

  const privateKey = crypto.createPrivateKey(storedIdentity.credentials.privateKey);
  const signer = signers.newPrivateKeySigner(privateKey);
  const grpcClient = await newGrpcConnection(storedIdentity.mspId);

  const gateway = connect({
    client: grpcClient,
    identity: {
      mspId: storedIdentity.mspId,
      credentials: Buffer.from(storedIdentity.credentials.certificate),
    },
    signer,
    evaluateOptions: () => ({ deadline: Date.now() + 15000 }),
    endorseOptions: () => ({ deadline: Date.now() + 30000 }),
    submitOptions: () => ({ deadline: Date.now() + 15000 }),
    commitStatusOptions: () => ({ deadline: Date.now() + 120000 }),
  });

  return { gateway, grpcClient };
}

async function submitTransaction(username, channelName, chaincodeName, fnName, ...args) {
  const { gateway, grpcClient } = await buildGateway(username);
  try {
    const network = gateway.getNetwork(channelName);
    const contract = network.getContract(chaincodeName);
    const result = await contract.submitTransaction(fnName, ...args);
    const str = Buffer.from(result).toString();
    return str ? JSON.parse(str) : {};
  } finally {
    gateway.close();
    grpcClient.close();
  }
}

async function evaluateTransaction(username, channelName, chaincodeName, fnName, ...args) {
  const { gateway, grpcClient } = await buildGateway(username);
  try {
    const network = gateway.getNetwork(channelName);
    const contract = network.getContract(chaincodeName);
    const result = await contract.evaluateTransaction(fnName, ...args);
    const str = Buffer.from(result).toString();
    return str ? JSON.parse(str) : {};
  } finally {
    gateway.close();
    grpcClient.close();
  }
}

module.exports = { submitTransaction, evaluateTransaction };
