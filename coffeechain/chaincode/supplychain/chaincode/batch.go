package chaincode

import (
	"encoding/json"
	"fmt"
	"math"
	"strconv"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/supplychain/chaincode/models"
)

func getBatch(ctx contractapi.TransactionContextInterface, batchID string) (*models.Batch, error) {
	data, err := ctx.GetStub().GetState("BATCH:" + batchID)
	if err != nil {
		return nil, err
	}
	if data == nil {
		return nil, fmt.Errorf("BATCH_NOT_FOUND: %s", batchID)
	}
	var batch models.Batch
	if err := json.Unmarshal(data, &batch); err != nil {
		return nil, err
	}
	return &batch, nil
}

func saveBatch(ctx contractapi.TransactionContextInterface, batch *models.Batch) error {
	data, err := json.Marshal(batch)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("BATCH:"+batch.BatchID, data)
}

func (s *SupplyChainContract) OpenBatch(ctx contractapi.TransactionContextInterface,
	batchID, seasonID, contractID, collectionPoint, openDate string) error {
	if err := requireMSP(ctx, "CoopMSP"); err != nil {
		return err
	}
	existing, err := ctx.GetStub().GetState("BATCH:" + batchID)
	if err != nil {
		return err
	}
	if existing != nil {
		return fmt.Errorf("BATCH_ALREADY_EXISTS: %s", batchID)
	}
	batch := models.Batch{
		DocType: "batch", BatchID: batchID, SeasonID: seasonID,
		ContractID: contractID, CollectionPoint: collectionPoint,
		OpenDate: openDate, Status: models.BatchStatusOpen,
		TotalCherryKg: 0, FarmerCount: 0,
	}
	return saveBatch(ctx, &batch)
}

func (s *SupplyChainContract) CloseBatch(ctx contractapi.TransactionContextInterface, batchID, closeDate string) error {
	if err := requireMSP(ctx, "CoopMSP"); err != nil {
		return err
	}
	batch, err := getBatch(ctx, batchID)
	if err != nil {
		return err
	}
	if batch.Status != models.BatchStatusOpen {
		return fmt.Errorf("BATCH_NOT_OPEN: %s is currently %s", batchID, batch.Status)
	}
	if batch.FarmerCount == 0 {
		return fmt.Errorf("BATCH_HAS_NO_DELIVERIES: cannot close empty batch %s", batchID)
	}
	batch.Status = models.BatchStatusClosed
	batch.CloseDate = closeDate
	return saveBatch(ctx, batch)
}

func (s *SupplyChainContract) RecordTransport(ctx contractapi.TransactionContextInterface,
	batchID, vehicleReg, departureWeightKgStr, departureDate, expectedArrivalDate string) error {
	if err := requireMSP(ctx, "CoopMSP"); err != nil {
		return err
	}
	batch, err := getBatch(ctx, batchID)
	if err != nil {
		return err
	}
	if batch.Status != models.BatchStatusClosed {
		return fmt.Errorf("BATCH_NOT_CLOSED: %s is currently %s", batchID, batch.Status)
	}
	departureWeightKg, err := strconv.ParseFloat(departureWeightKgStr, 64)
	if err != nil {
		return fmt.Errorf("INVALID_WEIGHT: %v", err)
	}
	transport := models.TransportRecord{
		DocType: "transport", BatchID: batchID, VehicleReg: vehicleReg,
		DepartureWeightKg: departureWeightKg, DepartureDate: departureDate,
		ExpectedArrivalDate: expectedArrivalDate,
	}
	tData, err := json.Marshal(transport)
	if err != nil {
		return err
	}
	if err := ctx.GetStub().PutState("TRANSPORT:"+batchID, tData); err != nil {
		return err
	}
	batch.Status = models.BatchStatusInTransit
	return saveBatch(ctx, batch)
}

func (s *SupplyChainContract) ConfirmBatchArrival(ctx contractapi.TransactionContextInterface,
	batchID, gateInWeightKgStr, arrivalDate string) error {
	if err := requireMSP(ctx, "MillMSP", "CoopMSP"); err != nil {
		return err
	}
	batch, err := getBatch(ctx, batchID)
	if err != nil {
		return err
	}
	if batch.Status != models.BatchStatusInTransit {
		return fmt.Errorf("BATCH_NOT_IN_TRANSIT: %s is currently %s", batchID, batch.Status)
	}
	gateInWeightKg, err := strconv.ParseFloat(gateInWeightKgStr, 64)
	if err != nil {
		return fmt.Errorf("INVALID_WEIGHT: %v", err)
	}
	tData, err := ctx.GetStub().GetState("TRANSPORT:" + batchID)
	if err != nil {
		return err
	}
	if tData == nil {
		return fmt.Errorf("TRANSPORT_RECORD_NOT_FOUND: %s", batchID)
	}
	var transport models.TransportRecord
	if err := json.Unmarshal(tData, &transport); err != nil {
		return err
	}
	discrepancy := math.Abs(gateInWeightKg-transport.DepartureWeightKg) / transport.DepartureWeightKg
	arrival := models.ArrivalRecord{
		DocType: "arrival", BatchID: batchID,
		GateInWeightKg: gateInWeightKg, ArrivalDate: arrivalDate,
		DiscrepancyPercent: discrepancy * 100,
		DiscrepancyFlagged: discrepancy > 0.02,
	}
	aData, err := json.Marshal(arrival)
	if err != nil {
		return err
	}
	if err := ctx.GetStub().PutState("ARRIVAL:"+batchID, aData); err != nil {
		return err
	}
	batch.Status = models.BatchStatusAtMill
	return saveBatch(ctx, batch)
}

func (s *SupplyChainContract) GetAllBatches(ctx contractapi.TransactionContextInterface) ([]*models.Batch, error) {
	query := `{"selector":{"docType":"batch"}}`
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var batches []*models.Batch
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var b models.Batch
		if err := json.Unmarshal(result.Value, &b); err != nil {
			return nil, err
		}
		batches = append(batches, &b)
	}
	if batches == nil {
		batches = []*models.Batch{}
	}
	return batches, nil
}

func (s *SupplyChainContract) GetBatchByID(ctx contractapi.TransactionContextInterface, batchID string) (*models.Batch, error) {
	return getBatch(ctx, batchID)
}
