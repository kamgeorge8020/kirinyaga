package models

const (
	ContractStatusDraft             = "DRAFT"
	ContractStatusPendingSignatures = "PENDING_SIGNATURES"
	ContractStatusActive            = "ACTIVE"
	ContractStatusCompleted         = "COMPLETED"
)

type SeasonContract struct {
	DocType       string            `json:"docType"`
	ContractID    string            `json:"contractID"`
	SeasonID      string            `json:"seasonID"`
	BuyerName     string            `json:"buyerName"`
	StartDate     string            `json:"startDate"`
	EndDate       string            `json:"endDate"`
	MinVolumeKg   float64           `json:"minVolumeKg"`
	MaxVolumeKg   float64           `json:"maxVolumeKg"`
	PaymentTiming string            `json:"paymentTiming"`
	Status        string            `json:"status"`
	SignedBy      map[string]string `json:"signedBy"`
	CreatedDate   string            `json:"createdDate"`
}
