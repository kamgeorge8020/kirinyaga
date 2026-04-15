#!/bin/bash
set -e

NETWORK=/home/kamaster/kirinyaga-fabric/coffeechain/network
CRYPTO=$NETWORK/crypto-config/peerOrganizations
ORDERER=orderer.kirinyaga.co.ke:7050
ORDERER_CA=$NETWORK/crypto-config/ordererOrganizations/kirinyaga.co.ke/tlsca/tlsca.kirinyaga.co.ke-cert.pem

export FABRIC_CFG_PATH=/home/kamaster/kirinyaga-fabric/fabric-samples/config
export CORE_PEER_TLS_ENABLED=true

SC_PACKAGE_ID=supplychain_1.0:fd5012e54ba8ffd25ebdcb8ab87a88ea1e5722f594b2044715eaae0c6668f977
TF_PACKAGE_ID=tradefinance_1.0:4e0b0776bf41a5d4646702af1be62023d6ce554ea25ad538a37a21d9c47802c8

approve() {
  local MSPID=$1
  local PEER_ADDRESS=$2
  local TLS_CERT=$3
  local MSP_PATH=$4
  local CHANNEL=$5
  local CC_NAME=$6
  local PACKAGE_ID=$7
  local PEER_NAME=$8

  export CORE_PEER_LOCALMSPID=$MSPID
  export CORE_PEER_ADDRESS=$PEER_ADDRESS
  export CORE_PEER_TLS_ROOTCERT_FILE=$TLS_CERT
  export CORE_PEER_MSPCONFIGPATH=$MSP_PATH

  peer lifecycle chaincode approveformyorg \
    -o $ORDERER \
    --ordererTLSHostnameOverride orderer.kirinyaga.co.ke \
    --tls --cafile $ORDERER_CA \
    --channelID $CHANNEL \
    --name $CC_NAME \
    --version 1.0 \
    --package-id $PACKAGE_ID \
    --sequence 1 \
    && echo "Approved $CC_NAME on $PEER_NAME" || echo "FAILED $CC_NAME on $PEER_NAME"
}

echo "====== Approving supplychain on main-supplychain ======"

approve CoopMSP peer0.coop.kirinyaga.co.ke:7051 \
  $CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt \
  $CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp \
  main-supplychain supplychain $SC_PACKAGE_ID peer0.coop

approve MillMSP peer0.mill.kirinyaga.co.ke:9051 \
  $CRYPTO/mill.kirinyaga.co.ke/peers/peer0.mill.kirinyaga.co.ke/tls/ca.crt \
  $CRYPTO/mill.kirinyaga.co.ke/users/Admin@mill.kirinyaga.co.ke/msp \
  main-supplychain supplychain $SC_PACKAGE_ID peer0.mill

approve BuyerMSP peer0.buyer.kirinyaga.co.ke:10051 \
  $CRYPTO/buyer.kirinyaga.co.ke/peers/peer0.buyer.kirinyaga.co.ke/tls/ca.crt \
  $CRYPTO/buyer.kirinyaga.co.ke/users/Admin@buyer.kirinyaga.co.ke/msp \
  main-supplychain supplychain $SC_PACKAGE_ID peer0.buyer

approve GovtMSP peer0.govt.kirinyaga.co.ke:10053 \
  $CRYPTO/govt.kirinyaga.co.ke/peers/peer0.govt.kirinyaga.co.ke/tls/ca.crt \
  $CRYPTO/govt.kirinyaga.co.ke/users/Admin@govt.kirinyaga.co.ke/msp \
  main-supplychain supplychain $SC_PACKAGE_ID peer0.govt

echo ""
echo "====== Approving tradefinance on trade-finance ======"

approve CoopMSP peer0.coop.kirinyaga.co.ke:7051 \
  $CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt \
  $CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp \
  trade-finance tradefinance $TF_PACKAGE_ID peer0.coop

approve BuyerMSP peer0.buyer.kirinyaga.co.ke:10051 \
  $CRYPTO/buyer.kirinyaga.co.ke/peers/peer0.buyer.kirinyaga.co.ke/tls/ca.crt \
  $CRYPTO/buyer.kirinyaga.co.ke/users/Admin@buyer.kirinyaga.co.ke/msp \
  trade-finance tradefinance $TF_PACKAGE_ID peer0.buyer

approve BankMSP peer0.bank.kirinyaga.co.ke:11051 \
  $CRYPTO/bank.kirinyaga.co.ke/peers/peer0.bank.kirinyaga.co.ke/tls/ca.crt \
  $CRYPTO/bank.kirinyaga.co.ke/users/Admin@bank.kirinyaga.co.ke/msp \
  trade-finance tradefinance $TF_PACKAGE_ID peer0.bank

approve GovtMSP peer0.govt.kirinyaga.co.ke:10053 \
  $CRYPTO/govt.kirinyaga.co.ke/peers/peer0.govt.kirinyaga.co.ke/tls/ca.crt \
  $CRYPTO/govt.kirinyaga.co.ke/users/Admin@govt.kirinyaga.co.ke/msp \
  trade-finance tradefinance $TF_PACKAGE_ID peer0.govt

echo ""
echo "====== Checking commit readiness ======"
export CORE_PEER_LOCALMSPID=CoopMSP
export CORE_PEER_ADDRESS=peer0.coop.kirinyaga.co.ke:7051
export CORE_PEER_TLS_ROOTCERT_FILE=$CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=$CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp

echo "supplychain readiness:"
peer lifecycle chaincode checkcommitreadiness \
  --channelID main-supplychain \
  --name supplychain \
  --version 1.0 \
  --sequence 1 \
  --output json

echo "tradefinance readiness:"
peer lifecycle chaincode checkcommitreadiness \
  --channelID trade-finance \
  --name tradefinance \
  --version 1.0 \
  --sequence 1 \
  --output json
