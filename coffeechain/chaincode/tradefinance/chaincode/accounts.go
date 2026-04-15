package chaincode

import (
	"encoding/json"
	"fmt"
	"time"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/tradefinance/chaincode/models"
)

func (s *TradeFinanceContract) RegisterFarmerAccount(ctx contractapi.TransactionContextInterface,
	farmerID, paymentMethod, accountNumber string) error {
	if err := requireMSP(ctx, "BankMSP"); err != nil {
		return err
	}
	validMethods := map[string]bool{"M-PESA": true, "EQUITY": true, "KCB": true, "COOP_BANK": true, "FAMILY_BANK": true}
	if !validMethods[paymentMethod] {
		return fmt.Errorf("INVALID_PAYMENT_METHOD: %s", paymentMethod)
	}
	if len(accountNumber) < 4 {
		return fmt.Errorf("INVALID_ACCOUNT_NUMBER: too short")
	}
	masked := "****" + accountNumber[len(accountNumber)-4:]
	account := models.FarmerPaymentAccount{
		DocType: "farmerAccount", FarmerID: farmerID,
		PaymentMethod: paymentMethod, MaskedAccountNumber: masked,
		RegistrationDate: time.Now().UTC().Format(time.RFC3339),
	}
	data, err := json.Marshal(account)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("ACCOUNT:"+farmerID, data)
}

func (s *TradeFinanceContract) GetFarmerAccounts(ctx contractapi.TransactionContextInterface) ([]*models.FarmerPaymentAccount, error) {
	if err := requireMSP(ctx, "BankMSP"); err != nil {
		return nil, err
	}
	query := `{"selector":{"docType":"farmerAccount"}}`
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var accounts []*models.FarmerPaymentAccount
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var a models.FarmerPaymentAccount
		if err := json.Unmarshal(result.Value, &a); err != nil {
			return nil, err
		}
		accounts = append(accounts, &a)
	}
	if accounts == nil {
		accounts = []*models.FarmerPaymentAccount{}
	}
	return accounts, nil
}
