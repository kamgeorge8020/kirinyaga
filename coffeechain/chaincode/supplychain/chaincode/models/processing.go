package models

type ProcessingStageRecord struct {
	DocType         string  `json:"docType"`
	BatchID         string  `json:"batchID"`
	Stage           string  `json:"stage"`
	InputWeightKg   float64 `json:"inputWeightKg"`
	OutputWeightKg  float64 `json:"outputWeightKg"`
	StageDate       string  `json:"stageDate"`
	MoisturePercent float64 `json:"moisturePercent,omitempty"`
	DryingMethod    string  `json:"dryingMethod,omitempty"`
	AAKg            float64 `json:"aaKg,omitempty"`
	ABKg            float64 `json:"abKg,omitempty"`
	CKg             float64 `json:"cKg,omitempty"`
	WasteKg         float64 `json:"wasteKg,omitempty"`
}

type OutturnRatioRecord struct {
	DocType             string  `json:"docType"`
	BatchID             string  `json:"batchID"`
	TotalGreenBeanKg    float64 `json:"totalGreenBeanKg"`
	OriginalCherryKg    float64 `json:"originalCherryKg"`
	OutturnRatio        float64 `json:"outturnRatio"`
	Status              string  `json:"status"`
	InvestigationStatus string  `json:"investigationStatus,omitempty"`
}
