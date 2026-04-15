package main

import (
	"log"
	"os"
	"github.com/hyperledger/fabric-chaincode-go/shim"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/supplychain/chaincode"
)

func main() {
	sc := new(chaincode.SupplyChainContract)
	cc, err := contractapi.NewChaincode(sc)
	if err != nil {
		log.Panicf("Error creating supplychain chaincode: %v", err)
	}

	// CCaaS mode — listen on address from env
	addr := os.Getenv("CHAINCODE_SERVER_ADDRESS")
	if addr == "" {
		addr = "0.0.0.0:7052"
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
		log.Panicf("Error starting supplychain chaincode server: %v", err)
	}
}
