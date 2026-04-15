#!/bin/bash
set -e

NETWORK=/home/kamaster/kirinyaga-fabric/coffeechain/network
CRYPTO=$NETWORK/crypto-config/peerOrganizations
ORDERER=orderer.kirinyaga.co.ke:7050
ORDERER_CA=$NETWORK/crypto-config/ordererOrganizations/kirinyaga.co.ke/tlsca/tlsca.kirinyaga.co.ke-cert.pem

export FABRIC_CFG_PATH=/home/kamaster/kirinyaga-fabric/fabric-samples/config
export CORE_PEER_TLS_ENABLED=true

echo "====== Committing supplychain on main-supplychain ======"

export CORE_PEER_LOCALMSPID=CoopMSP
export CORE_PEER_ADDRESS=peer0.coop.kirinyaga.co.ke:7051
export CORE_PEER_TLS_ROOTCERT_FILE=$CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=$CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp

peer lifecycle chaincode commit \
  -o $ORDERER \
  --ordererTLSHostnameOverride orderer.kirinyaga.co.ke \
  --tls --cafile $ORDERER_CA \
  --channelID main-supplychain \
  --name supplychain \
  --version 1.0 \
  --sequence 1 \
  --peerAddresses peer0.coop.kirinyaga.co.ke:7051 \
  --tlsRootCertFiles $CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt \
  --peerAddresses peer0.mill.kirinyaga.co.ke:9051 \
  --tlsRootCertFiles $CRYPTO/mill.kirinyaga.co.ke/peers/peer0.mill.kirinyaga.co.ke/tls/ca.crt \
  --peerAddresses peer0.buyer.kirinyaga.co.ke:10051 \
  --tlsRootCertFiles $CRYPTO/buyer.kirinyaga.co.ke/peers/peer0.buyer.kirinyaga.co.ke/tls/ca.crt \
  --peerAddresses peer0.govt.kirinyaga.co.ke:10053 \
  --tlsRootCertFiles $CRYPTO/govt.kirinyaga.co.ke/peers/peer0.govt.kirinyaga.co.ke/tls/ca.crt \
  && echo "supplychain committed successfully" || echo "supplychain commit FAILED"

echo ""
echo "====== Committing tradefinance on trade-finance ======"

export CORE_PEER_LOCALMSPID=CoopMSP
export CORE_PEER_ADDRESS=peer0.coop.kirinyaga.co.ke:7051
export CORE_PEER_TLS_ROOTCERT_FILE=$CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=$CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp

peer lifecycle chaincode commit \
  -o $ORDERER \
  --ordererTLSHostnameOverride orderer.kirinyaga.co.ke \
  --tls --cafile $ORDERER_CA \
  --channelID trade-finance \
  --name tradefinance \
  --version 1.0 \
  --sequence 1 \
  --peerAddresses peer0.coop.kirinyaga.co.ke:7051 \
  --tlsRootCertFiles $CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt \
  --peerAddresses peer0.buyer.kirinyaga.co.ke:10051 \
  --tlsRootCertFiles $CRYPTO/buyer.kirinyaga.co.ke/peers/peer0.buyer.kirinyaga.co.ke/tls/ca.crt \
  --peerAddresses peer0.bank.kirinyaga.co.ke:11051 \
  --tlsRootCertFiles $CRYPTO/bank.kirinyaga.co.ke/peers/peer0.bank.kirinyaga.co.ke/tls/ca.crt \
  --peerAddresses peer0.govt.kirinyaga.co.ke:10053 \
  --tlsRootCertFiles $CRYPTO/govt.kirinyaga.co.ke/peers/peer0.govt.kirinyaga.co.ke/tls/ca.crt \
  && echo "tradefinance committed successfully" || echo "tradefinance commit FAILED"

echo ""
echo "====== Verifying committed chaincodes ======"
peer lifecycle chaincode querycommitted --channelID main-supplychain
peer lifecycle chaincode querycommitted --channelID trade-finance
