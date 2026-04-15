package models

type LoanRecord struct {
	DocType          string  `json:"docType"`
	LoanID           string  `json:"loanID"`
	FarmerID         string  `json:"farmerID"`
	AmountKES        float64 `json:"amountKES"`
	DisbursementDate string  `json:"disbursementDate"`
	EligibilityBasis string  `json:"eligibilityBasis"`
	RepaymentMethod  string  `json:"repaymentMethod"`
	Status           string  `json:"status"`
}
