#!/bin/bash
set -e

NETWORK=/home/kamaster/kirinyaga-fabric/coffeechain/network
CRYPTO=$NETWORK/crypto-config/peerOrganizations
ORDERER=orderer.kirinyaga.co.ke:7050
ORDERER_CA=$NETWORK/crypto-config/ordererOrganizations/kirinyaga.co.ke/tlsca/tlsca.kirinyaga.co.ke-cert.pem

export FABRIC_CFG_PATH=/home/kamaster/kirinyaga-fabric/fabric-samples/config
export CORE_PEER_TLS_ENABLED=true

install_chaincode() {
  local MSPID=$1
  local PEER_ADDRESS=$2
  local TLS_CERT=$3
  local MSP_PATH=$4
  local PACKAGE=$5
  local PEER_NAME=$6

  export CORE_PEER_LOCALMSPID=$MSPID
  export CORE_PEER_ADDRESS=$PEER_ADDRESS
  export CORE_PEER_TLS_ROOTCERT_FILE=$TLS_CERT
  export CORE_PEER_MSPCONFIGPATH=$MSP_PATH

  peer lifecycle chaincode install $PACKAGE && echo "Installed on $PEER_NAME" || echo "FAILED on $PEER_NAME"
}

echo "====== Installing supplychain chaincode ======"

install_chaincode CoopMSP peer0.coop.kirinyaga.co.ke:7051   $CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt   $CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp   $NETWORK/chaincode-packages/supplychain.tar.gz peer0.coop

install_chaincode CoopMSP peer1.coop.kirinyaga.co.ke:8051   $CRYPTO/coop.kirinyaga.co.ke/peers/peer1.coop.kirinyaga.co.ke/tls/ca.crt   $CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp   $NETWORK/chaincode-packages/supplychain.tar.gz peer1.coop

install_chaincode MillMSP peer0.mill.kirinyaga.co.ke:9051   $CRYPTO/mill.kirinyaga.co.ke/peers/peer0.mill.kirinyaga.co.ke/tls/ca.crt   $CRYPTO/mill.kirinyaga.co.ke/users/Admin@mill.kirinyaga.co.ke/msp   $NETWORK/chaincode-packages/supplychain.tar.gz peer0.mill

install_chaincode MillMSP peer1.mill.kirinyaga.co.ke:9055   $CRYPTO/mill.kirinyaga.co.ke/peers/peer1.mill.kirinyaga.co.ke/tls/ca.crt   $CRYPTO/mill.kirinyaga.co.ke/users/Admin@mill.kirinyaga.co.ke/msp   $NETWORK/chaincode-packages/supplychain.tar.gz peer1.mill

install_chaincode BuyerMSP peer0.buyer.kirinyaga.co.ke:10051   $CRYPTO/buyer.kirinyaga.co.ke/peers/peer0.buyer.kirinyaga.co.ke/tls/ca.crt   $CRYPTO/buyer.kirinyaga.co.ke/users/Admin@buyer.kirinyaga.co.ke/msp   $NETWORK/chaincode-packages/supplychain.tar.gz peer0.buyer

install_chaincode GovtMSP peer0.govt.kirinyaga.co.ke:10053   $CRYPTO/govt.kirinyaga.co.ke/peers/peer0.govt.kirinyaga.co.ke/tls/ca.crt   $CRYPTO/govt.kirinyaga.co.ke/users/Admin@govt.kirinyaga.co.ke/msp   $NETWORK/chaincode-packages/supplychain.tar.gz peer0.govt

echo ""
echo "====== Installing tradefinance chaincode ======"

install_chaincode CoopMSP peer0.coop.kirinyaga.co.ke:7051   $CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt   $CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp   $NETWORK/chaincode-packages/tradefinance.tar.gz peer0.coop

install_chaincode BuyerMSP peer0.buyer.kirinyaga.co.ke:10051   $CRYPTO/buyer.kirinyaga.co.ke/peers/peer0.buyer.kirinyaga.co.ke/tls/ca.crt   $CRYPTO/buyer.kirinyaga.co.ke/users/Admin@buyer.kirinyaga.co.ke/msp   $NETWORK/chaincode-packages/tradefinance.tar.gz peer0.buyer

install_chaincode BankMSP peer0.bank.kirinyaga.co.ke:11051   $CRYPTO/bank.kirinyaga.co.ke/peers/peer0.bank.kirinyaga.co.ke/tls/ca.crt   $CRYPTO/bank.kirinyaga.co.ke/users/Admin@bank.kirinyaga.co.ke/msp   $NETWORK/chaincode-packages/tradefinance.tar.gz peer0.bank

install_chaincode GovtMSP peer0.govt.kirinyaga.co.ke:10053   $CRYPTO/govt.kirinyaga.co.ke/peers/peer0.govt.kirinyaga.co.ke/tls/ca.crt   $CRYPTO/govt.kirinyaga.co.ke/users/Admin@govt.kirinyaga.co.ke/msp   $NETWORK/chaincode-packages/tradefinance.tar.gz peer0.govt

echo ""
echo "====== Querying installed chaincodes on peer0.coop ======"
export CORE_PEER_LOCALMSPID=CoopMSP
export CORE_PEER_ADDRESS=peer0.coop.kirinyaga.co.ke:7051
export CORE_PEER_TLS_ROOTCERT_FILE=$CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=$CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp
peer lifecycle chaincode queryinstalled
