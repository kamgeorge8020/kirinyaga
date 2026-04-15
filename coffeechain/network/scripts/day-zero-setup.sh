#!/bin/bash
set -e

CRYPTO=/home/kamaster/kirinyaga-fabric/coffeechain/network/crypto-config/peerOrganizations
NETWORK=/home/kamaster/kirinyaga-fabric/coffeechain/network

echo "====== Day Zero: Registering and Enrolling Org Users ======"

register_and_enrol() {
  local USERNAME=$1
  local PASSWORD=$2
  local PORT=$3
  local DOMAIN=$4
  local ROLE=$5
  local CA_NAME=ca.$DOMAIN

  export FABRIC_CA_CLIENT_HOME=/tmp/fabric-ca/$USERNAME

  # First enrol as admin to get admin rights
  fabric-ca-client enroll     -u https://admin:adminpw@localhost:$PORT     --caname $CA_NAME     --tls.certfiles $CRYPTO/$DOMAIN/ca/$CA_NAME-cert.pem     2>&1 | grep -E "Stored|error|Error" || true

  # Register the org user
  fabric-ca-client register     --caname $CA_NAME     --id.name $USERNAME     --id.secret $PASSWORD     --id.type client     --id.attrs "role=$ROLE:ecert"     --tls.certfiles $CRYPTO/$DOMAIN/ca/$CA_NAME-cert.pem     2>&1 | grep -E "Successfully|error|already" || true

  # Enrol the org user
  export FABRIC_CA_CLIENT_HOME=/tmp/fabric-ca/enrolled/$USERNAME
  fabric-ca-client enroll     -u https://$USERNAME:$PASSWORD@localhost:$PORT     --caname $CA_NAME     --tls.certfiles $CRYPTO/$DOMAIN/ca/$CA_NAME-cert.pem     2>&1 | grep -E "Stored|error|Error" || true

  echo "$USERNAME enrolled successfully"
}

register_and_enrol coop_clerk    "CoopClerk@2024"    7054  coop.kirinyaga.co.ke  clerk
register_and_enrol mill_operator "MillOp@2024"       8054  mill.kirinyaga.co.ke  operator
register_and_enrol buyer_agent   "BuyerAg@2024"      9054  buyer.kirinyaga.co.ke agent
register_and_enrol govt_officer  "GovtOff@2024"      10054 govt.kirinyaga.co.ke  officer
register_and_enrol bank_officer  "BankOff@2024"      11054 bank.kirinyaga.co.ke  officer

echo ""
echo "====== Loading Certificates into CouchDB Wallet ======"
cd /home/kamaster/kirinyaga-fabric/coffeechain/backend
node scripts/enrol-operators.js

echo ""
echo "====== Day Zero Setup Complete ======"
echo "Credentials:"
echo "  coop_clerk    / CoopClerk@2024"
echo "  mill_operator / MillOp@2024"
echo "  buyer_agent   / BuyerAg@2024"
echo "  govt_officer  / GovtOff@2024"
echo "  bank_officer  / BankOff@2024"
