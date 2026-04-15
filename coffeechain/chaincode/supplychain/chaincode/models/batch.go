package models

const (
	BatchStatusOpen      = "OPEN"
	BatchStatusClosed    = "CLOSED"
	BatchStatusInTransit = "IN_TRANSIT"
	BatchStatusAtMill    = "AT_MILL"
	BatchStatusGraded    = "GRADED"
	BatchStatusPurchased = "PURCHASED"
)

type Batch struct {
	DocType         string  `json:"docType"`
	BatchID         string  `json:"batchID"`
	SeasonID        string  `json:"seasonID"`
	ContractID      string  `json:"contractID"`
	CollectionPoint string  `json:"collectionPoint"`
	OpenDate        string  `json:"openDate"`
	CloseDate       string  `json:"closeDate,omitempty"`
	Status          string  `json:"status"`
	TotalCherryKg   float64 `json:"totalCherryKg"`
	FarmerCount     int     `json:"farmerCount"`
}

type TransportRecord struct {
	DocType             string  `json:"docType"`
	BatchID             string  `json:"batchID"`
	VehicleReg          string  `json:"vehicleReg"`
	DepartureWeightKg   float64 `json:"departureWeightKg"`
	DepartureDate       string  `json:"departureDate"`
	ExpectedArrivalDate string  `json:"expectedArrivalDate"`
}

type ArrivalRecord struct {
	DocType            string  `json:"docType"`
	BatchID            string  `json:"batchID"`
	GateInWeightKg     float64 `json:"gateInWeightKg"`
	ArrivalDate        string  `json:"arrivalDate"`
	DiscrepancyPercent float64 `json:"discrepancyPercent"`
	DiscrepancyFlagged bool    `json:"discrepancyFlagged"`
}
