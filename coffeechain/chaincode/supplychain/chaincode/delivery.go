package chaincode

import (
	"encoding/json"
	"fmt"
	"strconv"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/supplychain/chaincode/models"
)

func (s *SupplyChainContract) RecordDelivery(ctx contractapi.TransactionContextInterface,
	farmerID, batchID, cherryWeightKgStr, deliveryDate, collectionPoint string) error {
	if err := requireMSP(ctx, "CoopMSP", "MillMSP"); err != nil {
		return err
	}
	farmerData, err := ctx.GetStub().GetState("FARMER:" + farmerID)
	if err != nil {
		return err
	}
	if farmerData == nil {
		return fmt.Errorf("FARMER_NOT_FOUND: %s", farmerID)
	}
	batch, err := getBatch(ctx, batchID)
	if err != nil {
		return err
	}
	if batch.Status != models.BatchStatusOpen {
		return fmt.Errorf("BATCH_NOT_OPEN: %s is currently %s", batchID, batch.Status)
	}
	cherryWeightKg, err := strconv.ParseFloat(cherryWeightKgStr, 64)
	if err != nil {
		return fmt.Errorf("INVALID_WEIGHT: %v", err)
	}
	if cherryWeightKg <= 0 {
		return fmt.Errorf("INVALID_WEIGHT: must be greater than 0")
	}
	txID := ctx.GetStub().GetTxID()
	delivery := models.DeliveryRecord{
		DocType: "delivery", DeliveryID: txID,
		FarmerID: farmerID, BatchID: batchID,
		ContractID: batch.ContractID, CherryWeightKg: cherryWeightKg,
		DeliveryDate: deliveryDate, CollectionPoint: collectionPoint,
	}
	dData, err := json.Marshal(delivery)
	if err != nil {
		return err
	}
	if err := ctx.GetStub().PutState("DELIVERY:"+txID, dData); err != nil {
		return err
	}
	batch.TotalCherryKg += cherryWeightKg
	batch.FarmerCount++
	return saveBatch(ctx, batch)
}

func (s *SupplyChainContract) GetDeliveriesByBatch(ctx contractapi.TransactionContextInterface,
	batchID, pageSizeStr, bookmark string) ([]*models.DeliveryRecord, error) {
	pageSize, err := strconv.ParseInt(pageSizeStr, 10, 32)
	if err != nil || pageSize <= 0 {
		pageSize = 50
	}
	query := fmt.Sprintf(`{"selector":{"docType":"delivery","batchID":"%s"}}`, batchID)
	iter, _, err := ctx.GetStub().GetQueryResultWithPagination(query, int32(pageSize), bookmark)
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

func (s *SupplyChainContract) GetDeliveriesByFarmer(ctx contractapi.TransactionContextInterface,
	farmerID, pageSizeStr, bookmark string) ([]*models.DeliveryRecord, error) {
	pageSize, err := strconv.ParseInt(pageSizeStr, 10, 32)
	if err != nil || pageSize <= 0 {
		pageSize = 50
	}
	query := fmt.Sprintf(`{"selector":{"docType":"delivery","farmerID":"%s"}}`, farmerID)
	iter, _, err := ctx.GetStub().GetQueryResultWithPagination(query, int32(pageSize), bookmark)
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
