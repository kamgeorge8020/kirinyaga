package chaincode

import (
	"encoding/json"
	"fmt"
	"time"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/tradefinance/chaincode/models"
)

func (s *TradeFinanceContract) TriggerPayment(ctx contractapi.TransactionContextInterface,
	batchID, totalAmountKESStr string) error {
	if err := requireMSP(ctx, "BuyerMSP"); err != nil {
		return err
	}
	var totalAmountKES float64
	fmt.Sscanf(totalAmountKESStr, "%f", &totalAmountKES)
	if totalAmountKES <= 0 {
		return fmt.Errorf("INVALID_AMOUNT: payment must be greater than 0")
	}
	payment := models.BuyerPaymentRecord{
		DocType: "buyerPayment", BatchID: batchID,
		TotalAmountKES: totalAmountKES,
		PaymentDate:    time.Now().UTC().Format(time.RFC3339),
		Status:         "TRIGGERED",
	}
	pData, err := json.Marshal(payment)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("PAYMENT:"+batchID, pData)
}

func (s *TradeFinanceContract) ReleaseSeasonPayments(ctx contractapi.TransactionContextInterface,
	paymentResultsJSON string) error {
	if err := requireMSP(ctx, "CoopMSP", "BankMSP", "GovtMSP"); err != nil {
		return err
	}
	settlementData, err := ctx.GetStub().GetState("SETTLEMENT:APPROVAL")
	if err != nil {
		return err
	}
	if settlementData == nil {
		return fmt.Errorf("SETTLEMENT_NOT_APPROVED: no settlement approval record found")
	}
	var approval models.SettlementApproval
	if err := json.Unmarshal(settlementData, &approval); err != nil {
		return err
	}
	if approval.Status != "APPROVED" {
		return fmt.Errorf("SETTLEMENT_NOT_APPROVED: current status is %s", approval.Status)
	}
	var paymentResults []map[string]interface{}
	if err := json.Unmarshal([]byte(paymentResultsJSON), &paymentResults); err != nil {
		return fmt.Errorf("INVALID_PAYMENT_RESULTS: %v", err)
	}
	now := time.Now().UTC().Format(time.RFC3339)
	for _, result := range paymentResults {
		farmerID, ok := result["farmerID"].(string)
		if !ok || farmerID == "" {
			continue
		}
		txRef, _ := result["transactionReference"].(string)
		amountKES, _ := result["amountKES"].(float64)
		method, _ := result["paymentMethod"].(string)
		masked, _ := result["maskedDestination"].(string)
		proof := models.PaymentProofRecord{
			DocType: "paymentProof", FarmerID: farmerID,
			AmountKES: amountKES, PaymentMethod: method,
			MaskedDestination: masked, ReleaseTimestamp: now,
			TransactionReference: txRef,
		}
		pData, err := json.Marshal(proof)
		if err != nil {
			return err
		}
		if err := ctx.GetStub().PutState("PROOF:"+farmerID, pData); err != nil {
			return err
		}
	}
	return nil
}

func (s *TradeFinanceContract) GetFarmerPaymentCalculation(ctx contractapi.TransactionContextInterface,
	farmerID string) (*models.FarmerNetPayout, error) {
	query := fmt.Sprintf(`{"selector":{"docType":"farmerShare","farmerID":"%s"}}`, farmerID)
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var grossTotal float64
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var share models.FarmerShareRecord
		if err := json.Unmarshal(result.Value, &share); err != nil {
			return nil, err
		}
		grossTotal += share.GrossShareKES
	}
	var loanRepayment float64
	loanData, err := ctx.GetStub().GetState("LOAN:" + farmerID)
	if err != nil {
		return nil, err
	}
	if loanData != nil {
		var loan models.LoanRecord
		if err := json.Unmarshal(loanData, &loan); err == nil {
			if loan.Status == "ACTIVE_CONFIRMED" {
				loanRepayment = loan.AmountKES
			}
		}
	}
	govtTax := grossTotal * 0.02
	coopLevy := grossTotal * 0.05
	return &models.FarmerNetPayout{
		FarmerID:            farmerID,
		GrossSeasonEarnings: grossTotal,
		GovtTaxDeduction:    govtTax,
		CoopLevyDeduction:   coopLevy,
		LoanRepayment:       loanRepayment,
		NetPayoutKES:        grossTotal - govtTax - coopLevy - loanRepayment,
	}, nil
}

func (s *TradeFinanceContract) GetBuyerPayments(ctx contractapi.TransactionContextInterface) ([]*models.BuyerPaymentRecord, error) {
	if err := requireMSP(ctx, "BankMSP"); err != nil {
		return nil, err
	}
	query := `{"selector":{"docType":"buyerPayment"}}`
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var payments []*models.BuyerPaymentRecord
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var p models.BuyerPaymentRecord
		if err := json.Unmarshal(result.Value, &p); err != nil {
			return nil, err
		}
		payments = append(payments, &p)
	}
	if payments == nil {
		payments = []*models.BuyerPaymentRecord{}
	}
	return payments, nil
}
