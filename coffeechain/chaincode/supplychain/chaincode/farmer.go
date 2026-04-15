package chaincode

import (
	"encoding/json"
	"fmt"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/supplychain/chaincode/models"
)

func (s *SupplyChainContract) RegisterFarmer(ctx contractapi.TransactionContextInterface,
	farmerID, fullName, nationalID, phoneNumber, location, farmSizeHa, collectionPoint, registrationDate string) error {
	if err := requireMSP(ctx, "CoopMSP"); err != nil {
		return err
	}
	existing, err := ctx.GetStub().GetState("FARMER:" + farmerID)
	if err != nil {
		return err
	}
	if existing != nil {
		return fmt.Errorf("FARMER_ALREADY_EXISTS: %s", farmerID)
	}
	farmer := models.Farmer{
		DocType: "farmer", FarmerID: farmerID, FullName: fullName,
		NationalID: nationalID, PhoneNumber: phoneNumber, Location: location,
		FarmSizeHa: farmSizeHa, CollectionPoint: collectionPoint,
		RegistrationDate: registrationDate, Status: "ACTIVE",
	}
	data, err := json.Marshal(farmer)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("FARMER:"+farmerID, data)
}

func (s *SupplyChainContract) GetFarmerByID(ctx contractapi.TransactionContextInterface, farmerID string) (*models.Farmer, error) {
	data, err := ctx.GetStub().GetState("FARMER:" + farmerID)
	if err != nil {
		return nil, err
	}
	if data == nil {
		return nil, fmt.Errorf("FARMER_NOT_FOUND: %s", farmerID)
	}
	var farmer models.Farmer
	if err := json.Unmarshal(data, &farmer); err != nil {
		return nil, err
	}
	return &farmer, nil
}

func (s *SupplyChainContract) QueryFarmersByFilter(ctx contractapi.TransactionContextInterface,
	filter, collectionPoint string) ([]*models.Farmer, error) {
	var query string
	if collectionPoint != "" && filter != "" {
		query = fmt.Sprintf(`{"selector":{"docType":"farmer","collectionPoint":"%s","$or":[{"farmerID":{"$regex":"(?i)%s"}},{"fullName":{"$regex":"(?i)%s"}},{"location":{"$regex":"(?i)%s"}}]}}`, collectionPoint, filter, filter, filter)
	} else if collectionPoint != "" {
		query = fmt.Sprintf(`{"selector":{"docType":"farmer","collectionPoint":"%s"}}`, collectionPoint)
	} else if filter != "" {
		query = fmt.Sprintf(`{"selector":{"docType":"farmer","$or":[{"farmerID":{"$regex":"(?i)%s"}},{"fullName":{"$regex":"(?i)%s"}},{"location":{"$regex":"(?i)%s"}}]}}`, filter, filter, filter)
	} else {
		query = `{"selector":{"docType":"farmer"}}`
	}
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var farmers []*models.Farmer
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var f models.Farmer
		if err := json.Unmarshal(result.Value, &f); err != nil {
			return nil, err
		}
		farmers = append(farmers, &f)
	}
	if farmers == nil {
		farmers = []*models.Farmer{}
	}
	return farmers, nil
}

func (s *SupplyChainContract) GetFarmerDeliveryHistory(ctx contractapi.TransactionContextInterface, farmerID string) ([]*models.DeliveryRecord, error) {
	if err := requireMSP(ctx, "BankMSP", "CoopMSP", "GovtMSP"); err != nil {
		return nil, err
	}
	query := fmt.Sprintf(`{"selector":{"docType":"delivery","farmerID":"%s"}}`, farmerID)
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var history []*models.DeliveryRecord
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var d models.DeliveryRecord
		if err := json.Unmarshal(result.Value, &d); err != nil {
			return nil, err
		}
		history = append(history, &d)
	}
	if history == nil {
		history = []*models.DeliveryRecord{}
	}
	return history, nil
}
