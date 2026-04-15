package models

type FloorPriceRecord struct {
	DocType       string  `json:"docType"`
	AAFloor       float64 `json:"aaFloor"`
	ABFloor       float64 `json:"abFloor"`
	CFloor        float64 `json:"cFloor"`
	EffectiveDate string  `json:"effectiveDate"`
	Reason        string  `json:"reason"`
	ChangedBy     string  `json:"changedBy"`
	Timestamp     string  `json:"timestamp"`
}

type NCEPriceRecord struct {
	DocType     string  `json:"docType"`
	NCEAA       float64 `json:"nceAA"`
	NCEAB       float64 `json:"nceAB"`
	NCEC        float64 `json:"nceC"`
	ReadingDate string  `json:"readingDate"`
	SourceNotes string  `json:"sourceNotes"`
	UpdatedBy   string  `json:"updatedBy"`
}

type DeductionRateRecord struct {
	DocType       string  `json:"docType"`
	RateType      string  `json:"rateType"`
	NewRate       float64 `json:"newRate"`
	OldRate       float64 `json:"oldRate"`
	Reason        string  `json:"reason"`
	EffectiveDate string  `json:"effectiveDate"`
	ChangedBy     string  `json:"changedBy"`
	Timestamp     string  `json:"timestamp"`
}
