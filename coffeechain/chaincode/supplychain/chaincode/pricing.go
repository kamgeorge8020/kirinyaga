package chaincode

import (
	"encoding/json"
	"fmt"
	"strconv"
	"time"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/supplychain/chaincode/models"
)

func (s *SupplyChainContract) SetFloorPrice(ctx contractapi.TransactionContextInterface,
	aaFloorStr, abFloorStr, cFloorStr, effectiveDate, reason string) error {
	if err := requireMSP(ctx, "GovtMSP"); err != nil {
		return err
	}
	aaFloor, _ := strconv.ParseFloat(aaFloorStr, 64)
	abFloor, _ := strconv.ParseFloat(abFloorStr, 64)
	cFloor, _ := strconv.ParseFloat(cFloorStr, 64)
	if aaFloor <= 0 || abFloor <= 0 || cFloor <= 0 {
		return fmt.Errorf("INVALID_FLOOR_PRICES: all prices must be greater than 0")
	}
	if abFloor >= aaFloor {
		return fmt.Errorf("INVALID_FLOOR_PRICES: AB floor must be less than AA floor")
	}
	if cFloor >= abFloor {
		return fmt.Errorf("INVALID_FLOOR_PRICES: C floor must be less than AB floor")
	}
	callerID, _ := ctx.GetClientIdentity().GetID()
	record := models.FloorPriceRecord{
		DocType: "floorPrice", AAFloor: aaFloor, ABFloor: abFloor, CFloor: cFloor,
		EffectiveDate: effectiveDate, Reason: reason,
		ChangedBy: callerID, Timestamp: time.Now().UTC().Format(time.RFC3339),
	}
	data, err := json.Marshal(record)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("FLOOR_PRICE:CURRENT", data)
}

func (s *SupplyChainContract) WriteNCEPrice(ctx contractapi.TransactionContextInterface,
	nceAAStr, nceABStr, nceCStr, readingDate, sourceNotes string) error {
	if err := requireMSP(ctx, "GovtMSP"); err != nil {
		return err
	}
	nceAA, _ := strconv.ParseFloat(nceAAStr, 64)
	nceAB := nceAA * 0.85
	nceC := nceAA * 0.70
	if nceABStr != "" {
		if v, err := strconv.ParseFloat(nceABStr, 64); err == nil {
			nceAB = v
		}
	}
	if nceCStr != "" {
		if v, err := strconv.ParseFloat(nceCStr, 64); err == nil {
			nceC = v
		}
	}
	callerID, _ := ctx.GetClientIdentity().GetID()
	record := models.NCEPriceRecord{
		DocType: "ncePrice", NCEAA: nceAA, NCEAB: nceAB, NCEC: nceC,
		ReadingDate: readingDate, SourceNotes: sourceNotes, UpdatedBy: callerID,
	}
	data, err := json.Marshal(record)
	if err != nil {
		return err
	}
	if err := ctx.GetStub().PutState("NCE:CURRENT", data); err != nil {
		return err
	}
	return ctx.GetStub().PutState("NCE:"+readingDate, data)
}

func (s *SupplyChainContract) UpdateDeductionRate(ctx contractapi.TransactionContextInterface,
	rateType, newRateStr, reason, effectiveDate string) error {
	if err := requireMSP(ctx, "GovtMSP"); err != nil {
		return err
	}
	validRateTypes := map[string]bool{"TRANSPORT": true, "WAREHOUSING": true, "MILLING": true, "COOP_LEVY": true, "GOVT_TAX": true}
	if !validRateTypes[rateType] {
		return fmt.Errorf("INVALID_RATE_TYPE: %s", rateType)
	}
	newRate, _ := strconv.ParseFloat(newRateStr, 64)
	var oldRate float64
	existing, err := ctx.GetStub().GetState("DEDUCTION_RATE:" + rateType)
	if err != nil {
		return err
	}
	if existing != nil {
		var prev models.DeductionRateRecord
		if err := json.Unmarshal(existing, &prev); err == nil {
			oldRate = prev.NewRate
		}
	}
	callerID, _ := ctx.GetClientIdentity().GetID()
	record := models.DeductionRateRecord{
		DocType: "deductionRate", RateType: rateType, NewRate: newRate, OldRate: oldRate,
		Reason: reason, EffectiveDate: effectiveDate,
		ChangedBy: callerID, Timestamp: time.Now().UTC().Format(time.RFC3339),
	}
	data, err := json.Marshal(record)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("DEDUCTION_RATE:"+rateType, data)
}

func (s *SupplyChainContract) GetDeductionRates(ctx contractapi.TransactionContextInterface) (map[string]interface{}, error) {
	rateTypes := []string{"TRANSPORT", "WAREHOUSING", "MILLING", "COOP_LEVY", "GOVT_TAX"}
	rates := make(map[string]interface{})
	for _, rt := range rateTypes {
		data, err := ctx.GetStub().GetState("DEDUCTION_RATE:" + rt)
		if err != nil {
			return nil, err
		}
		if data != nil {
			var r models.DeductionRateRecord
			if err := json.Unmarshal(data, &r); err != nil {
				return nil, err
			}
			rates[rt] = r
		}
	}
	return rates, nil
}

func (s *SupplyChainContract) GetCurrentFloorPrices(ctx contractapi.TransactionContextInterface) (*models.FloorPriceRecord, error) {
	data, err := ctx.GetStub().GetState("FLOOR_PRICE:CURRENT")
	if err != nil {
		return nil, err
	}
	if data == nil {
		return nil, fmt.Errorf("NO_FLOOR_PRICE_SET")
	}
	var record models.FloorPriceRecord
	if err := json.Unmarshal(data, &record); err != nil {
		return nil, err
	}
	return &record, nil
}

func (s *SupplyChainContract) GetNCEHistory(ctx contractapi.TransactionContextInterface) ([]*models.NCEPriceRecord, error) {
	query := `{"selector":{"docType":"ncePrice"}}`
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var records []*models.NCEPriceRecord
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var r models.NCEPriceRecord
		if err := json.Unmarshal(result.Value, &r); err != nil {
			return nil, err
		}
		records = append(records, &r)
	}
	if records == nil {
		records = []*models.NCEPriceRecord{}
	}
	return records, nil
}
