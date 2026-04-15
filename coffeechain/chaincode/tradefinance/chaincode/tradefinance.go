package chaincode

import (
	"fmt"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

type TradeFinanceContract struct {
	contractapi.Contract
}

func requireMSP(ctx contractapi.TransactionContextInterface, allowed ...string) error {
	msp, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return err
	}
	for _, a := range allowed {
		if msp == a {
			return nil
		}
	}
	return fmt.Errorf("ACCESS_DENIED: caller MSP %s is not authorised for this function", msp)
}
