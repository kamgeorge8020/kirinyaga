package models

type BuyerPaymentRecord struct {
	DocType        string  `json:"docType"`
	BatchID        string  `json:"batchID"`
	TotalAmountKES float64 `json:"totalAmountKES"`
	PaymentDate    string  `json:"paymentDate"`
	Status         string  `json:"status"`
}

type FarmerShareRecord struct {
	DocType       string  `json:"docType"`
	BatchID       string  `json:"batchID"`
	FarmerID      string  `json:"farmerID"`
	CherryKg      float64 `json:"cherryKg"`
	SharePercent  float64 `json:"sharePercent"`
	GrossShareKES float64 `json:"grossShareKES"`
	SeasonTotal   float64 `json:"seasonTotal"`
}

type PaymentProofRecord struct {
	DocType              string  `json:"docType"`
	FarmerID             string  `json:"farmerID"`
	AmountKES            float64 `json:"amountKES"`
	PaymentMethod        string  `json:"paymentMethod"`
	MaskedDestination    string  `json:"maskedDestination"`
	ReleaseTimestamp     string  `json:"releaseTimestamp"`
	TransactionReference string  `json:"transactionReference"`
}
