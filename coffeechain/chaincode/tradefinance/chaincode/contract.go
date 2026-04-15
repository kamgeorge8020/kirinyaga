package chaincode

import (
	"encoding/json"
	"fmt"
	"time"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/tradefinance/chaincode/models"
)

func (s *TradeFinanceContract) CreateSeasonContract(ctx contractapi.TransactionContextInterface,
	contractID, seasonID, buyerName, startDate, endDate, minVolumeKgStr, maxVolumeKgStr string) error {
	if err := requireMSP(ctx, "CoopMSP"); err != nil {
		return err
	}
	existing, err := ctx.GetStub().GetState("CONTRACT:" + contractID)
	if err != nil {
		return err
	}
	if existing != nil {
		return fmt.Errorf("CONTRACT_ALREADY_EXISTS: %s", contractID)
	}
	var minVol, maxVol float64
	fmt.Sscanf(minVolumeKgStr, "%f", &minVol)
	fmt.Sscanf(maxVolumeKgStr, "%f", &maxVol)
	if maxVol < minVol {
		return fmt.Errorf("INVALID_VOLUMES: maxVolumeKg must be >= minVolumeKg")
	}
	contract := models.SeasonContract{
		DocType: "seasonContract", ContractID: contractID,
		SeasonID: seasonID, BuyerName: buyerName,
		StartDate: startDate, EndDate: endDate,
		MinVolumeKg: minVol, MaxVolumeKg: maxVol,
		PaymentTiming: "END_OF_SEASON",
		Status:        models.ContractStatusDraft,
		SignedBy:      map[string]string{},
		CreatedDate:   time.Now().UTC().Format(time.RFC3339),
	}
	data, err := json.Marshal(contract)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("CONTRACT:"+contractID, data)
}

func (s *TradeFinanceContract) SignSeasonContract(ctx contractapi.TransactionContextInterface,
	contractID string) error {
	if err := requireMSP(ctx, "CoopMSP", "BuyerMSP", "GovtMSP"); err != nil {
		return err
	}
	data, err := ctx.GetStub().GetState("CONTRACT:" + contractID)
	if err != nil {
		return err
	}
	if data == nil {
		return fmt.Errorf("CONTRACT_NOT_FOUND: %s", contractID)
	}
	var contract models.SeasonContract
	if err := json.Unmarshal(data, &contract); err != nil {
		return err
	}
	if contract.Status == models.ContractStatusActive || contract.Status == models.ContractStatusCompleted {
		return fmt.Errorf("CONTRACT_NOT_IN_SIGNABLE_STATE: contract is %s", contract.Status)
	}
	msp, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return err
	}
	if _, already := contract.SignedBy[msp]; already {
		return fmt.Errorf("ALREADY_SIGNED: %s has already signed contract %s", msp, contractID)
	}
	contract.SignedBy[msp] = time.Now().UTC().Format(time.RFC3339)
	required := []string{"CoopMSP", "BuyerMSP", "GovtMSP"}
	allSigned := true
	for _, r := range required {
		if _, ok := contract.SignedBy[r]; !ok {
			allSigned = false
			break
		}
	}
	if allSigned {
		contract.Status = models.ContractStatusActive
	} else {
		contract.Status = models.ContractStatusPendingSignatures
	}
	updated, err := json.Marshal(contract)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("CONTRACT:"+contractID, updated)
}

func (s *TradeFinanceContract) SignContractCompletion(ctx contractapi.TransactionContextInterface,
	contractID string) error {
	if err := requireMSP(ctx, "CoopMSP", "BuyerMSP", "GovtMSP"); err != nil {
		return err
	}
	data, err := ctx.GetStub().GetState("CONTRACT:" + contractID)
	if err != nil {
		return err
	}
	if data == nil {
		return fmt.Errorf("CONTRACT_NOT_FOUND: %s", contractID)
	}
	var contract models.SeasonContract
	if err := json.Unmarshal(data, &contract); err != nil {
		return err
	}
	if contract.Status != models.ContractStatusActive {
		return fmt.Errorf("CONTRACT_NOT_ACTIVE: contract %s is %s", contractID, contract.Status)
	}
	contract.Status = models.ContractStatusCompleted
	updated, err := json.Marshal(contract)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("CONTRACT:"+contractID, updated)
}

func (s *TradeFinanceContract) GetActiveContract(ctx contractapi.TransactionContextInterface) (*models.SeasonContract, error) {
	query := fmt.Sprintf(`{"selector":{"docType":"seasonContract","status":"%s"}}`, models.ContractStatusActive)
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	if iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var c models.SeasonContract
		if err := json.Unmarshal(result.Value, &c); err != nil {
			return nil, err
		}
		return &c, nil
	}
	return nil, fmt.Errorf("NO_ACTIVE_CONTRACT")
}

func (s *TradeFinanceContract) GetContractByID(ctx contractapi.TransactionContextInterface, contractID string) (*models.SeasonContract, error) {
	data, err := ctx.GetStub().GetState("CONTRACT:" + contractID)
	if err != nil {
		return nil, err
	}
	if data == nil {
		return nil, fmt.Errorf("CONTRACT_NOT_FOUND: %s", contractID)
	}
	var c models.SeasonContract
	if err := json.Unmarshal(data, &c); err != nil {
		return nil, err
	}
	return &c, nil
}
