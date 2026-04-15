package models

type DispatchRecord struct {
	DocType      string  `json:"docType"`
	DispatchID   string  `json:"dispatchID"`
	InputType    string  `json:"inputType"`
	Quantity     float64 `json:"quantity"`
	ValueKES     float64 `json:"valueKES"`
	DispatchDate string  `json:"dispatchDate"`
	Status       string  `json:"status"`
}

type InputDistributionRecord struct {
	DocType          string  `json:"docType"`
	DistributionID   string  `json:"distributionID"`
	FarmerID         string  `json:"farmerID"`
	InputType        string  `json:"inputType"`
	Quantity         float64 `json:"quantity"`
	ValueKES         float64 `json:"valueKES"`
	Acknowledged     bool    `json:"acknowledged"`
	AcknowledgedDate string  `json:"acknowledgedDate,omitempty"`
}

type InputBalance struct {
	InputType   string  `json:"inputType"`
	Received    float64 `json:"received"`
	Distributed float64 `json:"distributed"`
	Remaining   float64 `json:"remaining"`
}
