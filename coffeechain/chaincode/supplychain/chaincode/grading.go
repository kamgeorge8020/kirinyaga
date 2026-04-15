package chaincode

import (
	"encoding/json"
	"fmt"
	"strconv"
	"time"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/supplychain/chaincode/models"
)

func (s *SupplyChainContract) AssignGrade(ctx contractapi.TransactionContextInterface,
	batchID, overallGrade, moisturePercentStr, defectPercentStr string) error {
	if err := requireMSP(ctx, "MillMSP", "GovtMSP"); err != nil {
		return err
	}
	existing, err := ctx.GetStub().GetState("GRADE:" + batchID)
	if err != nil {
		return err
	}
	if existing != nil {
		return fmt.Errorf("GRADE_ALREADY_ASSIGNED: batch %s already has a grade", batchID)
	}
	moisturePercent, err := strconv.ParseFloat(moisturePercentStr, 64)
	if err != nil {
		return fmt.Errorf("INVALID_MOISTURE: %v", err)
	}
	defectPercent, err := strconv.ParseFloat(defectPercentStr, 64)
	if err != nil {
		return fmt.Errorf("INVALID_DEFECT: %v", err)
	}
	if moisturePercent > 12.5 {
		return fmt.Errorf("MOISTURE_EXCEEDS_MAX: %.2f%% exceeds maximum 12.5%%", moisturePercent)
	}
	if defectPercent > 5.0 {
		return fmt.Errorf("DEFECT_EXCEEDS_MAX: %.2f%% exceeds maximum 5.0%%", defectPercent)
	}
	sortingData, err := ctx.GetStub().GetState("STAGE:" + batchID + ":SORTING")
	if err != nil {
		return err
	}
	if sortingData == nil {
		return fmt.Errorf("BATCH_NOT_READY: sorting stage not complete for batch %s", batchID)
	}
	var sorting models.ProcessingStageRecord
	if err := json.Unmarshal(sortingData, &sorting); err != nil {
		return err
	}
	certID := "CERT-" + batchID
	now := time.Now().UTC().Format(time.RFC3339)
	grade := models.GradeRecord{
		DocType: "grade", BatchID: batchID, OverallGrade: overallGrade,
		MoisturePercent: moisturePercent, DefectPercent: defectPercent,
		AAKg: sorting.AAKg, ABKg: sorting.ABKg, CKg: sorting.CKg,
		WasteKg: sorting.WasteKg, Status: "PENDING_GOVT", CertID: certID,
	}
	gData, err := json.Marshal(grade)
	if err != nil {
		return err
	}
	if err := ctx.GetStub().PutState("GRADE:"+batchID, gData); err != nil {
		return err
	}
	cert := models.MillingCertificate{
		DocType: "millingCert", CertID: certID, BatchID: batchID,
		OverallGrade: overallGrade, MoisturePercent: moisturePercent,
		DefectPercent: defectPercent, IssuedDate: now, Status: "PENDING_COUNTY_GOVT",
	}
	cData, err := json.Marshal(cert)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("CERT:"+certID, cData)
}

func (s *SupplyChainContract) EndorseGrade(ctx contractapi.TransactionContextInterface, batchID string) error {
	if err := requireMSP(ctx, "GovtMSP", "MillMSP"); err != nil {
		return err
	}
	data, err := ctx.GetStub().GetState("GRADE:" + batchID)
	if err != nil {
		return err
	}
	if data == nil {
		return fmt.Errorf("GRADE_NOT_FOUND: %s", batchID)
	}
	var grade models.GradeRecord
	if err := json.Unmarshal(data, &grade); err != nil {
		return err
	}
	grade.Status = "CONFIRMED"
	updated, err := json.Marshal(grade)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("GRADE:"+batchID, updated)
}

func (s *SupplyChainContract) EndorseCertificate(ctx contractapi.TransactionContextInterface, certID string) error {
	if err := requireMSP(ctx, "GovtMSP", "MillMSP"); err != nil {
		return err
	}
	data, err := ctx.GetStub().GetState("CERT:" + certID)
	if err != nil {
		return err
	}
	if data == nil {
		return fmt.Errorf("CERT_NOT_FOUND: %s", certID)
	}
	var cert models.MillingCertificate
	if err := json.Unmarshal(data, &cert); err != nil {
		return err
	}
	cert.Status = "ACTIVE"
	updated, err := json.Marshal(cert)
	if err != nil {
		return err
	}
	if err := ctx.GetStub().PutState("CERT:"+certID, updated); err != nil {
		return err
	}
	batch, err := getBatch(ctx, cert.BatchID)
	if err != nil {
		return err
	}
	batch.Status = models.BatchStatusGraded
	return saveBatch(ctx, batch)
}

func (s *SupplyChainContract) GetCertificates(ctx contractapi.TransactionContextInterface) ([]*models.MillingCertificate, error) {
	query := `{"selector":{"docType":"millingCert"}}`
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var certs []*models.MillingCertificate
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var c models.MillingCertificate
		if err := json.Unmarshal(result.Value, &c); err != nil {
			return nil, err
		}
		certs = append(certs, &c)
	}
	if certs == nil {
		certs = []*models.MillingCertificate{}
	}
	return certs, nil
}
