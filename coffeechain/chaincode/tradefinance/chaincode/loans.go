package chaincode

import (
	"encoding/json"
	"fmt"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/tradefinance/chaincode/models"
)

func (s *TradeFinanceContract) RecordLoanDisbursement(ctx contractapi.TransactionContextInterface,
	farmerID, amountKESStr, disbursementDate, eligibilityBasis string) error {
	if err := requireMSP(ctx, "BankMSP", "CoopMSP"); err != nil {
		return err
	}
	var amountKES float64
	fmt.Sscanf(amountKESStr, "%f", &amountKES)
	if amountKES <= 0 {
		return fmt.Errorf("INVALID_AMOUNT: loan amount must be greater than 0")
	}
	existing, err := ctx.GetStub().GetState("LOAN:" + farmerID)
	if err != nil {
		return err
	}
	if existing != nil {
		var prev models.LoanRecord
		if err := json.Unmarshal(existing, &prev); err == nil {
			if prev.Status == "ACTIVE_CONFIRMED" || prev.Status == "ACTIVE_PENDING_COOP" {
				return fmt.Errorf("LOAN_ALREADY_ACTIVE: farmer %s already has an active loan", farmerID)
			}
		}
	}
	txID := ctx.GetStub().GetTxID()
	msp, _ := ctx.GetClientIdentity().GetMSPID()
	status := "ACTIVE_PENDING_COOP"
	if msp == "CoopMSP" {
		status = "ACTIVE_CONFIRMED"
	}
	loan := models.LoanRecord{
		DocType: "loan", LoanID: txID, FarmerID: farmerID,
		AmountKES: amountKES, DisbursementDate: disbursementDate,
		EligibilityBasis: eligibilityBasis, RepaymentMethod: "END_OF_SEASON",
		Status: status,
	}
	data, err := json.Marshal(loan)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("LOAN:"+farmerID, data)
}

func (s *TradeFinanceContract) GetActiveLoans(ctx contractapi.TransactionContextInterface) ([]*models.LoanRecord, error) {
	if err := requireMSP(ctx, "BankMSP"); err != nil {
		return nil, err
	}
	query := `{"selector":{"docType":"loan","status":{"$in":["ACTIVE_PENDING_COOP","ACTIVE_CONFIRMED"]}}}`
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var loans []*models.LoanRecord
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var l models.LoanRecord
		if err := json.Unmarshal(result.Value, &l); err != nil {
			return nil, err
		}
		loans = append(loans, &l)
	}
	if loans == nil {
		loans = []*models.LoanRecord{}
	}
	return loans, nil
}
