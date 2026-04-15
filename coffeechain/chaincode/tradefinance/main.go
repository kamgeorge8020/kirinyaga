package main

import (
	"log"
	"os"
	"github.com/hyperledger/fabric-chaincode-go/shim"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/tradefinance/chaincode"
)

func main() {
	tc := new(chaincode.TradeFinanceContract)
	cc, err := contractapi.NewChaincode(tc)
	if err != nil {
		log.Panicf("Error creating tradefinance chaincode: %v", err)
	}

	addr := os.Getenv("CHAINCODE_SERVER_ADDRESS")
	if addr == "" {
		addr = "0.0.0.0:7053"
	}
	ccid := os.Getenv("CHAINCODE_ID")

	server := &shim.ChaincodeServer{
		CCID:    ccid,
		Address: addr,
		CC:      cc,
		TLSProps: shim.TLSProperties{
			Disabled: true,
		},
	}
	if err := server.Start(); err != nil {
		log.Panicf("Error starting tradefinance chaincode server: %v", err)
	}
}
