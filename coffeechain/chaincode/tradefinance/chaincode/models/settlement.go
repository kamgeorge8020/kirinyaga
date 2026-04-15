package models

type SettlementApproval struct {
	DocType  string            `json:"docType"`
	SeasonID string            `json:"seasonID"`
	Status   string            `json:"status"`
	SignedBy map[string]string `json:"signedBy"`
	Required []string          `json:"required"`
}

type FarmerNetPayout struct {
	FarmerID             string  `json:"farmerID"`
	GrossSeasonEarnings  float64 `json:"grossSeasonEarnings"`
	TransportDeduction   float64 `json:"transportDeduction"`
	WarehousingDeduction float64 `json:"warehousingDeduction"`
	MillingDeduction     float64 `json:"millingDeduction"`
	CoopLevyDeduction    float64 `json:"coopLevyDeduction"`
	GovtTaxDeduction     float64 `json:"govtTaxDeduction"`
	InputsDeduction      float64 `json:"inputsDeduction"`
	LoanRepayment        float64 `json:"loanRepayment"`
	NetPayoutKES         float64 `json:"netPayoutKES"`
}
