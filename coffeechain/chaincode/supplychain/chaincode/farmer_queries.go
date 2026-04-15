package chaincode

import (
	"encoding/json"
	"fmt"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/supplychain/chaincode/models"
)

func (s *SupplyChainContract) GetFarmerBatches(ctx contractapi.TransactionContextInterface,
	farmerID string) ([]*models.DeliveryRecord, error) {
	query := fmt.Sprintf(`{"selector":{"docType":"delivery","farmerID":"%s"}}`, farmerID)
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var deliveries []*models.DeliveryRecord
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var d models.DeliveryRecord
		if err := json.Unmarshal(result.Value, &d); err != nil {
			return nil, err
		}
		deliveries = append(deliveries, &d)
	}
	if deliveries == nil {
		deliveries = []*models.DeliveryRecord{}
	}
	return deliveries, nil
}

func (s *SupplyChainContract) GetFarmerAuditTrail(ctx contractapi.TransactionContextInterface,
	farmerID string) ([]map[string]interface{}, error) {
	var trail []map[string]interface{}
	farmerData, err := ctx.GetStub().GetState("FARMER:" + farmerID)
	if err != nil {
		return nil, err
	}
	if farmerData != nil {
		var f map[string]interface{}
		if err := json.Unmarshal(farmerData, &f); err == nil {
			f["eventType"] = "FARMER_REGISTERED"
			trail = append(trail, f)
		}
	}
	deliveryQuery := fmt.Sprintf(`{"selector":{"docType":"delivery","farmerID":"%s"}}`, farmerID)
	deliveryIter, err := ctx.GetStub().GetQueryResult(deliveryQuery)
	if err != nil {
		return nil, err
	}
	defer deliveryIter.Close()
	for deliveryIter.HasNext() {
		result, err := deliveryIter.Next()
		if err != nil {
			return nil, err
		}
		var r map[string]interface{}
		if err := json.Unmarshal(result.Value, &r); err == nil {
			r["eventType"] = "CHERRY_DELIVERY"
			trail = append(trail, r)
		}
	}
	inputQuery := fmt.Sprintf(`{"selector":{"docType":"inputDistribution","farmerID":"%s"}}`, farmerID)
	inputIter, err := ctx.GetStub().GetQueryResult(inputQuery)
	if err != nil {
		return nil, err
	}
	defer inputIter.Close()
	for inputIter.HasNext() {
		result, err := inputIter.Next()
		if err != nil {
			return nil, err
		}
		var r map[string]interface{}
		if err := json.Unmarshal(result.Value, &r); err == nil {
			r["eventType"] = "INPUT_DISTRIBUTED"
			trail = append(trail, r)
		}
	}
	if trail == nil {
		trail = []map[string]interface{}{}
	}
	return trail, nil
}

func (s *SupplyChainContract) GetCoopDailyStats(ctx contractapi.TransactionContextInterface) (map[string]interface{}, error) {
	query := `{"selector":{"docType":"batch"}}`
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	openCount, atMillCount, inTransitCount := 0, 0, 0
	totalCherry := 0.0
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var b models.Batch
		if err := json.Unmarshal(result.Value, &b); err != nil {
			continue
		}
		totalCherry += b.TotalCherryKg
		switch b.Status {
		case models.BatchStatusOpen:
			openCount++
		case models.BatchStatusAtMill:
			atMillCount++
		case models.BatchStatusInTransit:
			inTransitCount++
		}
	}
	return map[string]interface{}{
		"openBatches":      openCount,
		"batchesAtMill":    atMillCount,
		"batchesInTransit": inTransitCount,
		"totalCherryKg":    totalCherry,
	}, nil
}
