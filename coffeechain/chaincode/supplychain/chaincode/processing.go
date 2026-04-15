package chaincode

import (
	"encoding/json"
	"fmt"
	"math"
	"strconv"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/supplychain/chaincode/models"
)

var stageSequence = []string{"PULPING", "DRYING", "HULLING", "SORTING"}

func validateStageSequence(ctx contractapi.TransactionContextInterface, batchID, requestedStage string) error {
	for i, s := range stageSequence {
		if s == requestedStage {
			for _, prev := range stageSequence[:i] {
				data, err := ctx.GetStub().GetState("STAGE:" + batchID + ":" + prev)
				if err != nil {
					return err
				}
				if data == nil {
					return fmt.Errorf("WRONG_STAGE_SEQUENCE: must complete %s before %s", prev, requestedStage)
				}
			}
			data, err := ctx.GetStub().GetState("STAGE:" + batchID + ":" + requestedStage)
			if err != nil {
				return err
			}
			if data != nil {
				return fmt.Errorf("STAGE_ALREADY_RECORDED: %s already recorded for batch %s", requestedStage, batchID)
			}
			return nil
		}
	}
	return fmt.Errorf("INVALID_STAGE: %s is not a valid processing stage", requestedStage)
}

func (s *SupplyChainContract) RecordProcessingStage(ctx contractapi.TransactionContextInterface,
	batchID, stage, inputWeightKgStr, outputWeightKgStr, stageDate,
	moisturePercentStr, dryingMethod, aaKgStr, abKgStr, cKgStr, wasteKgStr string) error {
	if err := requireMSP(ctx, "MillMSP", "CoopMSP"); err != nil {
		return err
	}
	batch, err := getBatch(ctx, batchID)
	if err != nil {
		return err
	}
	if batch.Status != models.BatchStatusAtMill {
		return fmt.Errorf("BATCH_NOT_AT_MILL: %s is currently %s", batchID, batch.Status)
	}
	if err := validateStageSequence(ctx, batchID, stage); err != nil {
		return err
	}
	inputWeightKg, err := strconv.ParseFloat(inputWeightKgStr, 64)
	if err != nil {
		return fmt.Errorf("INVALID_WEIGHT input: %v", err)
	}
	outputWeightKg, err := strconv.ParseFloat(outputWeightKgStr, 64)
	if err != nil {
		return fmt.Errorf("INVALID_WEIGHT output: %v", err)
	}
	if outputWeightKg > inputWeightKg {
		return fmt.Errorf("WEIGHT_EXCEEDS_INPUT: output %.2f cannot exceed input %.2f", outputWeightKg, inputWeightKg)
	}
	record := models.ProcessingStageRecord{
		DocType: "processingStage", BatchID: batchID, Stage: stage,
		InputWeightKg: inputWeightKg, OutputWeightKg: outputWeightKg, StageDate: stageDate,
	}
	if stage == "DRYING" {
		moisture, err := strconv.ParseFloat(moisturePercentStr, 64)
		if err != nil {
			return fmt.Errorf("INVALID_MOISTURE: %v", err)
		}
		if moisture > 12.5 {
			return fmt.Errorf("MOISTURE_EXCEEDS_MAX: %.2f%% exceeds maximum 12.5%%", moisture)
		}
		record.MoisturePercent = moisture
		record.DryingMethod = dryingMethod
	}
	if stage == "SORTING" {
		aaKg, _ := strconv.ParseFloat(aaKgStr, 64)
		abKg, _ := strconv.ParseFloat(abKgStr, 64)
		cKg, _ := strconv.ParseFloat(cKgStr, 64)
		wasteKg, _ := strconv.ParseFloat(wasteKgStr, 64)
		total := aaKg + abKg + cKg + wasteKg
		if math.Abs(total-inputWeightKg) > 1.0 {
			return fmt.Errorf("SORTING_TOTALS_MISMATCH: AA+AB+C+Waste=%.2f does not equal hulling output=%.2f (+-1kg tolerance)", total, inputWeightKg)
		}
		record.AAKg = aaKg
		record.ABKg = abKg
		record.CKg = cKg
		record.WasteKg = wasteKg
		if err := s.calculateOutturnRatio(ctx, batchID, aaKg+abKg+cKg, batch.TotalCherryKg); err != nil {
			return err
		}
	}
	rData, err := json.Marshal(record)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("STAGE:"+batchID+":"+stage, rData)
}

func (s *SupplyChainContract) calculateOutturnRatio(ctx contractapi.TransactionContextInterface,
	batchID string, totalGreenBeanKg, originalCherryKg float64) error {
	if originalCherryKg == 0 {
		return fmt.Errorf("INVALID_CHERRY_KG: cannot calculate outturn with zero cherry input")
	}
	ratio := totalGreenBeanKg / originalCherryKg
	status := "NORMAL"
	if ratio < 0.18 {
		status = "ALERT"
		alertPayload := fmt.Sprintf(`{"batchID":"%s","outturnRatio":%.4f,"status":"ALERT"}`, batchID, ratio)
		ctx.GetStub().SetEvent("OutturnAlert", []byte(alertPayload))
	} else if ratio > 0.22 {
		status = "ABOVE_AVERAGE"
	}
	record := models.OutturnRatioRecord{
		DocType: "outturnRatio", BatchID: batchID,
		TotalGreenBeanKg: totalGreenBeanKg, OriginalCherryKg: originalCherryKg,
		OutturnRatio: ratio, Status: status,
	}
	rData, err := json.Marshal(record)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("OUTTURN:"+batchID, rData)
}

func (s *SupplyChainContract) GetProcessingStages(ctx contractapi.TransactionContextInterface, batchID string) ([]*models.ProcessingStageRecord, error) {
	var stages []*models.ProcessingStageRecord
	for _, stage := range stageSequence {
		data, err := ctx.GetStub().GetState("STAGE:" + batchID + ":" + stage)
		if err != nil {
			return nil, err
		}
		if data != nil {
			var r models.ProcessingStageRecord
			if err := json.Unmarshal(data, &r); err != nil {
				return nil, err
			}
			stages = append(stages, &r)
		}
	}
	if stages == nil {
		stages = []*models.ProcessingStageRecord{}
	}
	return stages, nil
}
