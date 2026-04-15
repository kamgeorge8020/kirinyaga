package models

type GradeRecord struct {
	DocType         string  `json:"docType"`
	BatchID         string  `json:"batchID"`
	OverallGrade    string  `json:"overallGrade"`
	MoisturePercent float64 `json:"moisturePercent"`
	DefectPercent   float64 `json:"defectPercent"`
	AAKg            float64 `json:"aaKg"`
	ABKg            float64 `json:"abKg"`
	CKg             float64 `json:"cKg"`
	WasteKg         float64 `json:"wasteKg"`
	Status          string  `json:"status"`
	CertID          string  `json:"certID"`
}

type MillingCertificate struct {
	DocType         string  `json:"docType"`
	CertID          string  `json:"certID"`
	BatchID         string  `json:"batchID"`
	OverallGrade    string  `json:"overallGrade"`
	MoisturePercent float64 `json:"moisturePercent"`
	DefectPercent   float64 `json:"defectPercent"`
	IssuedDate      string  `json:"issuedDate"`
	Status          string  `json:"status"`
}
