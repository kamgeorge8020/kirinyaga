package chaincode

import (
	"encoding/json"
	"fmt"
	"strconv"
	"time"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
	"github.com/kirinyaga/coffeechain/supplychain/chaincode/models"
)

func (s *SupplyChainContract) SubmitPurchaseOffer(ctx contractapi.TransactionContextInterface,
	batchID, aaOfferPriceStr, abOfferPriceStr, cOfferPriceStr string) error {
	if err := requireMSP(ctx, "BuyerMSP", "CoopMSP", "GovtMSP"); err != nil {
		return err
	}
	batch, err := getBatch(ctx, batchID)
	if err != nil {
		return err
	}
	if batch.Status != models.BatchStatusGraded {
		return fmt.Errorf("BATCH_NOT_AVAILABLE: batch %s has status %s, expected GRADED", batchID, batch.Status)
	}
	certData, err := ctx.GetStub().GetState("CERT:CERT-" + batchID)
	if err != nil {
		return err
	}
	if certData == nil {
		return fmt.Errorf("NO_ACTIVE_CERTIFICATE: no certificate found for batch %s", batchID)
	}
	var cert models.MillingCertificate
	if err := json.Unmarshal(certData, &cert); err != nil {
		return err
	}
	if cert.Status != "ACTIVE" {
		return fmt.Errorf("NO_ACTIVE_CERTIFICATE: certificate for batch %s is %s", batchID, cert.Status)
	}
	floorData, err := ctx.GetStub().GetState("FLOOR_PRICE:CURRENT")
	if err != nil {
		return err
	}
	if floorData == nil {
		return fmt.Errorf("NO_FLOOR_PRICE_SET: county govt must set floor prices before purchases")
	}
	var floor models.FloorPriceRecord
	if err := json.Unmarshal(floorData, &floor); err != nil {
		return err
	}
	aaOffer, _ := strconv.ParseFloat(aaOfferPriceStr, 64)
	abOffer, _ := strconv.ParseFloat(abOfferPriceStr, 64)
	cOffer, _ := strconv.ParseFloat(cOfferPriceStr, 64)
	if aaOffer < floor.AAFloor || abOffer < floor.ABFloor || cOffer < floor.CFloor {
		return fmt.Errorf("OFFER_BELOW_FLOOR_PRICE: AA offer %.2f (floor %.2f), AB offer %.2f (floor %.2f), C offer %.2f (floor %.2f)",
			aaOffer, floor.AAFloor, abOffer, floor.ABFloor, cOffer, floor.CFloor)
	}
	offer := models.PurchaseOfferRecord{
		DocType: "purchaseOffer", BatchID: batchID,
		AAOfferPrice: aaOffer, ABOfferPrice: abOffer, COfferPrice: cOffer,
		Status: "PENDING_ENDORSEMENT", OfferDate: time.Now().UTC().Format(time.RFC3339),
	}
	data, err := json.Marshal(offer)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("OFFER:"+batchID, data)
}

func (s *SupplyChainContract) EndorsePurchase(ctx contractapi.TransactionContextInterface, batchID string) error {
	if err := requireMSP(ctx, "BuyerMSP", "CoopMSP", "GovtMSP"); err != nil {
		return err
	}
	data, err := ctx.GetStub().GetState("OFFER:" + batchID)
	if err != nil {
		return err
	}
	if data == nil {
		return fmt.Errorf("OFFER_NOT_FOUND: no purchase offer for batch %s", batchID)
	}
	var offer models.PurchaseOfferRecord
	if err := json.Unmarshal(data, &offer); err != nil {
		return err
	}
	offer.Status = "CONFIRMED"
	updated, err := json.Marshal(offer)
	if err != nil {
		return err
	}
	if err := ctx.GetStub().PutState("OFFER:"+batchID, updated); err != nil {
		return err
	}
	batch, err := getBatch(ctx, batchID)
	if err != nil {
		return err
	}
	batch.Status = models.BatchStatusPurchased
	return saveBatch(ctx, batch)
}

func (s *SupplyChainContract) ConfirmDeliveryReceipt(ctx contractapi.TransactionContextInterface,
	batchID, deliveryDate string) error {
	if err := requireMSP(ctx, "BuyerMSP"); err != nil {
		return err
	}
	batch, err := getBatch(ctx, batchID)
	if err != nil {
		return err
	}
	if batch.Status != models.BatchStatusPurchased {
		return fmt.Errorf("BATCH_NOT_PURCHASED: batch %s has status %s", batchID, batch.Status)
	}
	confirmation := models.DeliveryConfirmation{
		DocType: "deliveryConfirmation", BatchID: batchID,
		DeliveryDate: deliveryDate, Status: "CONFIRMED",
	}
	data, err := json.Marshal(confirmation)
	if err != nil {
		return err
	}
	return ctx.GetStub().PutState("DELIVERY_RECEIPT:"+batchID, data)
}

func (s *SupplyChainContract) GetAvailableBatches(ctx contractapi.TransactionContextInterface) ([]*models.Batch, error) {
	query := fmt.Sprintf(`{"selector":{"docType":"batch","status":"%s"}}`, models.BatchStatusGraded)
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

func (s *SupplyChainContract) GetPurchasesByBuyer(ctx contractapi.TransactionContextInterface) ([]*models.PurchaseOfferRecord, error) {
	query := `{"selector":{"docType":"purchaseOffer","status":"CONFIRMED"}}`
	iter, err := ctx.GetStub().GetQueryResult(query)
	if err != nil {
		return nil, err
	}
	defer iter.Close()
	var offers []*models.PurchaseOfferRecord
	for iter.HasNext() {
		result, err := iter.Next()
		if err != nil {
			return nil, err
		}
		var o models.PurchaseOfferRecord
		if err := json.Unmarshal(result.Value, &o); err != nil {
			return nil, err
		}
		offers = append(offers, &o)
	}
	if offers == nil {
		offers = []*models.PurchaseOfferRecord{}
	}
	return offers, nil
}
