package models

type PurchaseOfferRecord struct {
	DocType      string  `json:"docType"`
	BatchID      string  `json:"batchID"`
	AAOfferPrice float64 `json:"aaOfferPrice"`
	ABOfferPrice float64 `json:"abOfferPrice"`
	COfferPrice  float64 `json:"cOfferPrice"`
	Status       string  `json:"status"`
	OfferDate    string  `json:"offerDate"`
}

type DeliveryConfirmation struct {
	DocType      string `json:"docType"`
	BatchID      string `json:"batchID"`
	DeliveryDate string `json:"deliveryDate"`
	Status       string `json:"status"`
}
