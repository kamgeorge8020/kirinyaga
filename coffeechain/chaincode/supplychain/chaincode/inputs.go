package chaincode

import (
	"encoding/json"
	"fmt"
	"strconv"
	"time"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/supplychain/chaincode/models"
)

func updateInputBalance(ctx contractapi.TransactionContextInterface,
	inputType string, addReceived, addDistributed float64) error {
	key := "INPUT_BALANCE:" + inputType
	data, err := ctx.GetStub().GetState(key)
	if err != nil {
		return err
	}
	var bal models.InputBalance
	if data != nil {
		if err := json.Unmarshal(data, &bal); err != nil {
			return err
		}
	} else {
		bal = models.InputBalance{InputType: inputType}
	}
	bal.Received += addReceived
	bal.Distributed += addDistributed
	bal.Remaining = bal.Received - bal.Distributed
	updated, err := json.Marshal(bal)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState(key, updated)
}

func (s *SupplyChainContract) DispatchFarmInputs(ctx contractapi.TransactionContextInterface,
	dispatchID, inputType, quantityStr, valueKESStr, dispatchDate string) error {
	if err := requireMSP(ctx, "GovtMSP"); err != nil {
		return err
	}
	validTypes := map[string]bool{"CAN_FERTILISER": true, "DIMETHOATE": true, "SEEDLINGS": true}
	if !validTypes[inputType] {
		return fmt.Errorf("INVALID_INPUT_TYPE: %s", inputType)
	}
	existing, err := ctx.GetStub().GetState("DISPATCH:" + dispatchID)
	if err != nil {
		return err
	}
	if existing != nil {
		return fmt.Errorf("DISPATCH_ALREADY_EXISTS: %s", dispatchID)
	}
	quantity, _ := strconv.ParseFloat(quantityStr, 64)
	valueKES, _ := strconv.ParseFloat(valueKESStr, 64)
	record := models.DispatchRecord{
		DocType: "dispatch", DispatchID: dispatchID, InputType: inputType,
		Quantity: quantity, ValueKES: valueKES, DispatchDate: dispatchDate,
		Status: "AWAITING_COOP_SIGNATURE",
	}
	data, err := json.Marshal(record)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("DISPATCH:"+dispatchID, data)
}

func (s *SupplyChainContract) SignInputReceipt(ctx contractapi.TransactionContextInterface, dispatchID string) error {
	if err := requireMSP(ctx, "CoopMSP", "GovtMSP"); err != nil {
		return err
	}
	data, err := ctx.GetStub().GetState("DISPATCH:" + dispatchID)
	if err != nil {
		return err
	}
	if data == nil {
		return fmt.Errorf("DISPATCH_NOT_FOUND: %s", dispatchID)
	}
	var record models.DispatchRecord
	if err := json.Unmarshal(data, &record); err != nil {
		return err
	}
	if record.Status != "AWAITING_COOP_SIGNATURE" {
		return fmt.Errorf("DISPATCH_ALREADY_SIGNED: %s", dispatchID)
	}
	record.Status = "CHAIN_OF_CUSTODY_ESTABLISHED"
	updated, err := json.Marshal(record)
	if err != nil {
		return err
	}
	if err := ctx.GetStub().PutState("DISPATCH:"+dispatchID, updated); err != nil {
		return err
	}
	return updateInputBalance(ctx, record.InputType, record.Quantity, 0)
}

func (s *SupplyChainContract) DistributeInput(ctx contractapi.TransactionContextInterface,
	farmerID, inputType, quantityStr, valueKESStr string) error {
	if err := requireMSP(ctx, "CoopMSP"); err != nil {
		return err
	}
	farmerData, err := ctx.GetStub().GetState("FARMER:" + farmerID)
	if err != nil {
		return err
	}
	if farmerData == nil {
		return fmt.Errorf("FARMER_NOT_FOUND: %s", farmerID)
	}
	quantity, _ := strconv.ParseFloat(quantityStr, 64)
	valueKES, _ := strconv.ParseFloat(valueKESStr, 64)
	balData, err := ctx.GetStub().GetState("INPUT_BALANCE:" + inputType)
	if err != nil {
		return err
	}
	if balData == nil {
		return fmt.Errorf("INSUFFICIENT_INPUT_BALANCE: no stock received for %s", inputType)
	}
	var bal models.InputBalance
	if err := json.Unmarshal(balData, &bal); err != nil {
		return err
	}
	if bal.Remaining < quantity {
		return fmt.Errorf("INSUFFICIENT_INPUT_BALANCE: remaining %.2f < requested %.2f", bal.Remaining, quantity)
	}
	txID := ctx.GetStub().GetTxID()
	dist := models.InputDistributionRecord{
		DocType: "inputDistribution", DistributionID: txID,
		FarmerID: farmerID, InputType: inputType,
		Quantity: quantity, ValueKES: valueKES, Acknowledged: false,
	}
	dData, err := json.Marshal(dist)
	if err != nil {
		return err
	}
	if err := ctx.GetStub().PutState("DIST:"+txID, dData); err != nil {
		return err
	}
	return updateInputBalance(ctx, inputType, 0, quantity)
}

func (s *SupplyChainContract) AcknowledgeInputReceipt(ctx contractapi.TransactionContextInterface, distributionTxID string) error {
	if err := requireMSP(ctx, "CoopMSP"); err != nil {
		return err
	}
	key := "DIST:" + distributionTxID
	data, err := ctx.GetStub().GetState(key)
	if err != nil {
		return err
	}
	if data == nil {
		return fmt.Errorf("DISTRIBUTION_NOT_FOUND: no distribution record for txID %s", distributionTxID)
	}
	var dist models.InputDistributionRecord
	if err := json.Unmarshal(data, &dist); err != nil {
		return err
	}
	if dist.Acknowledged {
		return fmt.Errorf("ALREADY_ACKNOWLEDGED: distribution %s was already acknowledged", distributionTxID)
	}
	dist.Acknowledged = true
	dist.AcknowledgedDate = time.Now().UTC().Format(time.RFC3339)
	updated, err := json.Marshal(dist)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState(key, updated)
}

func (s *SupplyChainContract) GetInputBalance(ctx contractapi.TransactionContextInterface) ([]*models.InputBalance, error) {
	if err := requireMSP(ctx, "CoopMSP", "GovtMSP"); err != nil {
		return nil, err
	}
	inputTypes := []string{"CAN_FERTILISER", "DIMETHOATE", "SEEDLINGS"}
	var balances []*models.InputBalance
	for _, it := range inputTypes {
		data, err := ctx.GetStub().GetState("INPUT_BALANCE:" + it)
		if err != nil {
			return nil, err
		}
		if data != nil {
			var bal models.InputBalance
			if err := json.Unmarshal(data, &bal); err != nil {
				return nil, err
			}
			balances = append(balances, &bal)
		} else {
			balances = append(balances, &models.InputBalance{InputType: it})
		}
	}
	return balances, nil
}

func (s *SupplyChainContract) GetInputDistributionStatus(ctx contractapi.TransactionContextInterface,
	pageSizeStr, bookmark string) ([]*models.InputDistributionRecord, error) {
	if err := requireMSP(ctx, "GovtMSP", "CoopMSP"); err != nil {
		return nil, err
	}
	pageSize, err := strconv.ParseInt(pageSizeStr, 10, 32)
	if err != nil || pageSize <= 0 {
		pageSize = 100
	}
	query := `{"selector":{"docType":"inputDistribution"}}`
	iter, _, err := ctx.GetStub().GetQueryResultWithPagination(query, int32(pageSize), bookmark)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var results []*models.InputDistributionRecord
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var r models.InputDistributionRecord
		if err := json.Unmarshal(result.Value, &r); err != nil {
			return nil, err
		}
		results = append(results, &r)
	}
	if results == nil {
		results = []*models.InputDistributionRecord{}
	}
	return results, nil
}
