#!/bin/bash
set -e

ORDERER=orderer.kirinyaga.co.ke:7050
ORDERER_CA=/home/kamaster/kirinyaga-fabric/coffeechain/network/crypto-config/ordererOrganizations/kirinyaga.co.ke/tlsca/tlsca.kirinyaga.co.ke-cert.pem
CHANNEL_ARTIFACTS=/home/kamaster/kirinyaga-fabric/coffeechain/network/channel-artifacts
CRYPTO=/home/kamaster/kirinyaga-fabric/coffeechain/network/crypto-config/peerOrganizations

create_or_fetch_channel() {
  local CHANNEL=$1
  local TX_FILE=$2
  local BLOCK_FILE=$3
  echo "-- Creating or fetching channel: $CHANNEL --"
  peer channel create -o $ORDERER -c $CHANNEL -f $TX_FILE --outputBlock $BLOCK_FILE --tls --cafile $ORDERER_CA --ordererTLSHostnameOverride orderer.kirinyaga.co.ke 2>/dev/null || peer channel fetch 0 $BLOCK_FILE -o $ORDERER -c $CHANNEL --tls --cafile $ORDERER_CA --ordererTLSHostnameOverride orderer.kirinyaga.co.ke
}

join_peer() {
  local MSPID=$1
  local PEER_ADDRESS=$2
  local TLS_CERT=$3
  local MSP_PATH=$4
  local BLOCK_FILE=$5
  local PEER_NAME=$6
  export CORE_PEER_TLS_ENABLED=true
  export CORE_PEER_LOCALMSPID=$MSPID
  export CORE_PEER_ADDRESS=$PEER_ADDRESS
  export CORE_PEER_TLS_ROOTCERT_FILE=$TLS_CERT
  export CORE_PEER_MSPCONFIGPATH=$MSP_PATH
  peer channel join -b $BLOCK_FILE && echo "$PEER_NAME joined successfully" || echo "WARNING: $PEER_NAME may already be joined, continuing..."
}

echo ""
echo "====== main-supplychain channel ======"
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID=CoopMSP
export CORE_PEER_ADDRESS=peer0.coop.kirinyaga.co.ke:7051
export CORE_PEER_TLS_ROOTCERT_FILE=$CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=$CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp

create_or_fetch_channel main-supplychain $CHANNEL_ARTIFACTS/main-supplychain.tx $CHANNEL_ARTIFACTS/main-supplychain.block

echo "-- Joining peers to main-supplychain --"
join_peer CoopMSP peer0.coop.kirinyaga.co.ke:7051 $CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt $CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp $CHANNEL_ARTIFACTS/main-supplychain.block "peer0.coop"
join_peer CoopMSP peer1.coop.kirinyaga.co.ke:8051 $CRYPTO/coop.kirinyaga.co.ke/peers/peer1.coop.kirinyaga.co.ke/tls/ca.crt $CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp $CHANNEL_ARTIFACTS/main-supplychain.block "peer1.coop"
join_peer MillMSP peer0.mill.kirinyaga.co.ke:9051 $CRYPTO/mill.kirinyaga.co.ke/peers/peer0.mill.kirinyaga.co.ke/tls/ca.crt $CRYPTO/mill.kirinyaga.co.ke/users/Admin@mill.kirinyaga.co.ke/msp $CHANNEL_ARTIFACTS/main-supplychain.block "peer0.mill"
join_peer MillMSP peer1.mill.kirinyaga.co.ke:9055 $CRYPTO/mill.kirinyaga.co.ke/peers/peer1.mill.kirinyaga.co.ke/tls/ca.crt $CRYPTO/mill.kirinyaga.co.ke/users/Admin@mill.kirinyaga.co.ke/msp $CHANNEL_ARTIFACTS/main-supplychain.block "peer1.mill"
join_peer BuyerMSP peer0.buyer.kirinyaga.co.ke:10051 $CRYPTO/buyer.kirinyaga.co.ke/peers/peer0.buyer.kirinyaga.co.ke/tls/ca.crt $CRYPTO/buyer.kirinyaga.co.ke/users/Admin@buyer.kirinyaga.co.ke/msp $CHANNEL_ARTIFACTS/main-supplychain.block "peer0.buyer"
join_peer GovtMSP peer0.govt.kirinyaga.co.ke:10053 $CRYPTO/govt.kirinyaga.co.ke/peers/peer0.govt.kirinyaga.co.ke/tls/ca.crt $CRYPTO/govt.kirinyaga.co.ke/users/Admin@govt.kirinyaga.co.ke/msp $CHANNEL_ARTIFACTS/main-supplychain.block "peer0.govt"

echo ""
echo "====== trade-finance channel ======"
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID=CoopMSP
export CORE_PEER_ADDRESS=peer0.coop.kirinyaga.co.ke:7051
export CORE_PEER_TLS_ROOTCERT_FILE=$CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=$CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp

create_or_fetch_channel trade-finance $CHANNEL_ARTIFACTS/trade-finance.tx $CHANNEL_ARTIFACTS/trade-finance.block

echo "-- Joining peers to trade-finance --"
join_peer CoopMSP peer0.coop.kirinyaga.co.ke:7051 $CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt $CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp $CHANNEL_ARTIFACTS/trade-finance.block "peer0.coop"
join_peer BuyerMSP peer0.buyer.kirinyaga.co.ke:10051 $CRYPTO/buyer.kirinyaga.co.ke/peers/peer0.buyer.kirinyaga.co.ke/tls/ca.crt $CRYPTO/buyer.kirinyaga.co.ke/users/Admin@buyer.kirinyaga.co.ke/msp $CHANNEL_ARTIFACTS/trade-finance.block "peer0.buyer"
join_peer BankMSP peer0.bank.kirinyaga.co.ke:11051 $CRYPTO/bank.kirinyaga.co.ke/peers/peer0.bank.kirinyaga.co.ke/tls/ca.crt $CRYPTO/bank.kirinyaga.co.ke/users/Admin@bank.kirinyaga.co.ke/msp $CHANNEL_ARTIFACTS/trade-finance.block "peer0.bank"
join_peer GovtMSP peer0.govt.kirinyaga.co.ke:10053 $CRYPTO/govt.kirinyaga.co.ke/peers/peer0.govt.kirinyaga.co.ke/tls/ca.crt $CRYPTO/govt.kirinyaga.co.ke/users/Admin@govt.kirinyaga.co.ke/msp $CHANNEL_ARTIFACTS/trade-finance.block "peer0.govt"

echo ""
echo "====== Verifying channel membership ======"
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID=CoopMSP
export CORE_PEER_ADDRESS=peer0.coop.kirinyaga.co.ke:7051
export CORE_PEER_TLS_ROOTCERT_FILE=$CRYPTO/coop.kirinyaga.co.ke/peers/peer0.coop.kirinyaga.co.ke/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=$CRYPTO/coop.kirinyaga.co.ke/users/Admin@coop.kirinyaga.co.ke/msp
echo "Channels peer0.coop has joined:"
peer channel list
