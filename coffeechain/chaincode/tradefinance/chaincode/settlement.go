package chaincode

import (
	"encoding/json"
	"fmt"
	"time"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/tradefinance/chaincode/models"
)

func (s *TradeFinanceContract) ApproveSettlement(ctx contractapi.TransactionContextInterface,
	seasonID string) error {
	if err := requireMSP(ctx, "CoopMSP", "BankMSP", "GovtMSP"); err != nil {
		return err
	}
	key := "SETTLEMENT:APPROVAL"
	data, err := ctx.GetStub().GetState(key)
	if err != nil {
		return err
	}
	var approval models.SettlementApproval
	if data != nil {
		if err := json.Unmarshal(data, &approval); err != nil {
			return err
		}
	} else {
		approval = models.SettlementApproval{
			DocType: "settlementApproval", SeasonID: seasonID,
			Status: "PENDING", SignedBy: map[string]string{},
			Required: []string{"CoopMSP", "BankMSP", "GovtMSP"},
		}
	}
	if approval.Status == "APPROVED" {
		return fmt.Errorf("ALREADY_APPROVED: settlement has already been approved")
	}
	msp, err := ctx.GetClientIdentity().GetMSPID()
	if err != nil {
		return err
	}
	if _, already := approval.SignedBy[msp]; already {
		return fmt.Errorf("ALREADY_SIGNED: %s has already approved this settlement", msp)
	}
	approval.SignedBy[msp] = time.Now().UTC().Format(time.RFC3339)
	allSigned := true
	for _, r := range approval.Required {
		if _, ok := approval.SignedBy[r]; !ok {
			allSigned = false
			break
		}
	}
	if allSigned {
		approval.Status = "APPROVED"
	}
	updated, err := json.Marshal(approval)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState(key, updated)
}

func (s *TradeFinanceContract) GetSettlementApprovalStatus(ctx contractapi.TransactionContextInterface) (*models.SettlementApproval, error) {
	data, err := ctx.GetStub().GetState("SETTLEMENT:APPROVAL")
	if err != nil {
		return nil, err
	}
	if data == nil {
		return &models.SettlementApproval{Status: "PENDING", SignedBy: map[string]string{}}, nil
	}
	var approval models.SettlementApproval
	if err := json.Unmarshal(data, &approval); err != nil {
		return nil, err
	}
	return &approval, nil
}

func (s *TradeFinanceContract) GetSettlementPreview(ctx contractapi.TransactionContextInterface) ([]*models.FarmerNetPayout, error) {
	if err := requireMSP(ctx, "CoopMSP", "BankMSP", "GovtMSP"); err != nil {
		return nil, err
	}
	query := `{"selector":{"docType":"farmerShare"}}`
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	farmerTotals := map[string]float64{}
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var share models.FarmerShareRecord
		if err := json.Unmarshal(result.Value, &share); err != nil {
			continue
		}
		farmerTotals[share.FarmerID] += share.GrossShareKES
	}
	var payouts []*models.FarmerNetPayout
	for farmerID, gross := range farmerTotals {
		govtTax := gross * 0.02
		coopLevy := gross * 0.05
		var loanRepayment float64
		loanData, err := ctx.GetStub().GetState("LOAN:" + farmerID)
		if err == nil && loanData != nil {
			var loan models.LoanRecord
			if err := json.Unmarshal(loanData, &loan); err == nil && loan.Status == "ACTIVE_CONFIRMED" {
				loanRepayment = loan.AmountKES
			}
		}
		payouts = append(payouts, &models.FarmerNetPayout{
			FarmerID:            farmerID,
			GrossSeasonEarnings: gross,
			GovtTaxDeduction:    govtTax,
			CoopLevyDeduction:   coopLevy,
			LoanRepayment:       loanRepayment,
			NetPayoutKES:        gross - govtTax - coopLevy - loanRepayment,
		})
	}
	if payouts == nil {
		payouts = []*models.FarmerNetPayout{}
	}
	return payouts, nil
}

func (s *TradeFinanceContract) GetTaxRecords(ctx contractapi.TransactionContextInterface) ([]map[string]interface{}, error) {
	if err := requireMSP(ctx, "GovtMSP"); err != nil {
		return nil, err
	}
	query := `{"selector":{"docType":"buyerPayment"}}`
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var records []map[string]interface{}
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var p models.BuyerPaymentRecord
		if err := json.Unmarshal(result.Value, &p); err != nil {
			continue
		}
		taxRate := 0.02
		records = append(records, map[string]interface{}{
			"batchID":      p.BatchID,
			"grossKES":     p.TotalAmountKES,
			"taxRate":      taxRate,
			"taxCollected": p.TotalAmountKES * taxRate,
			"date":         p.PaymentDate,
			"status":       p.Status,
		})
	}
	if records == nil {
		records = []map[string]interface{}{}
	}
	return records, nil
}

func (s *TradeFinanceContract) GetFarmerAuditTrail(ctx contractapi.TransactionContextInterface, farmerID string) ([]map[string]interface{}, error) {
	var trail []map[string]interface{}
	loanData, err := ctx.GetStub().GetState("LOAN:" + farmerID)
	if err != nil {
		return nil, err
	}
	if loanData != nil {
		var r map[string]interface{}
		if err := json.Unmarshal(loanData, &r); err == nil {
			r["eventType"] = "LOAN_DISBURSED"
			trail = append(trail, r)
		}
	}
	proofData, err := ctx.GetStub().GetState("PROOF:" + farmerID)
	if err != nil {
		return nil, err
	}
	if proofData != nil {
		var r map[string]interface{}
		if err := json.Unmarshal(proofData, &r); err == nil {
			r["eventType"] = "PAYMENT_RELEASED"
			trail = append(trail, r)
		}
	}
	if trail == nil {
		trail = []map[string]interface{}{}
	}
	return trail, nil
}

func (s *TradeFinanceContract) GetFinalPayouts(ctx contractapi.TransactionContextInterface) ([]*models.FarmerNetPayout, error) {
	if err := requireMSP(ctx, "BankMSP"); err != nil {
		return nil, err
	}
	return s.GetSettlementPreview(ctx)
}

func (s *TradeFinanceContract) GetUnlinkedFarmers(ctx contractapi.TransactionContextInterface) ([]string, error) {
	if err := requireMSP(ctx, "BankMSP"); err != nil {
		return nil, err
	}
	query := `{"selector":{"docType":"farmerShare"}}`
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	seen := map[string]bool{}
	var unlinked []string
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var share models.FarmerShareRecord
		if err := json.Unmarshal(result.Value, &share); err != nil {
			continue
		}
		if seen[share.FarmerID] {
			continue
		}
		seen[share.FarmerID] = true
		accountData, err := ctx.GetStub().GetState("ACCOUNT:" + share.FarmerID)
		if err != nil {
			return nil, err
		}
		if accountData == nil {
			unlinked = append(unlinked, share.FarmerID)
		}
	}
	if unlinked == nil {
		unlinked = []string{}
	}
	return unlinked, nil
}
