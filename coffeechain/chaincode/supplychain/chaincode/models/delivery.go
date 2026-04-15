package models

type DeliveryRecord struct {
	DocType         string  `json:"docType"`
	DeliveryID      string  `json:"deliveryID"`
	FarmerID        string  `json:"farmerID"`
	BatchID         string  `json:"batchID"`
	ContractID      string  `json:"contractID"`
	CherryWeightKg  float64 `json:"cherryWeightKg"`
	DeliveryDate    string  `json:"deliveryDate"`
	CollectionPoint string  `json:"collectionPoint"`
}
