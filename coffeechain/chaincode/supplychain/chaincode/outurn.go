package chaincode

import (
	"encoding/json"
	"fmt"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/supplychain/chaincode/models"
)

func (s *SupplyChainContract) FlagOutturnInvestigation(ctx contractapi.TransactionContextInterface,
	batchID, reason string) error {
	if err := requireMSP(ctx, "MillMSP", "GovtMSP"); err != nil {
		return err
	}
	data, err := ctx.GetStub().GetState("OUTTURN:" + batchID)
	if err != nil {
		return err
	}
	if data == nil {
		return fmt.Errorf("OUTTURN_NOT_FOUND: no outturn record for batch %s", batchID)
	}
	var record models.OutturnRatioRecord
	if err := json.Unmarshal(data, &record); err != nil {
		return err
	}
	record.InvestigationStatus = "FLAGGED"
	updated, err := json.Marshal(record)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("OUTTURN:"+batchID, updated)
}

func (s *SupplyChainContract) GetOutturnByBatch(ctx contractapi.TransactionContextInterface, batchID string) (*models.OutturnRatioRecord, error) {
	data, err := ctx.GetStub().GetState("OUTTURN:" + batchID)
	if err != nil {
		return nil, err
	}
	if data == nil {
		return nil, fmt.Errorf("OUTTURN_NOT_FOUND: %s", batchID)
	}
	var record models.OutturnRatioRecord
	if err := json.Unmarshal(data, &record); err != nil {
		return nil, err
	}
	return &record, nil
}
