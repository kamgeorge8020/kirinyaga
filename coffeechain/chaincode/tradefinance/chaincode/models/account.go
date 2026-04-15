package models

type FarmerPaymentAccount struct {
	DocType             string `json:"docType"`
	FarmerID            string `json:"farmerID"`
	PaymentMethod       string `json:"paymentMethod"`
	MaskedAccountNumber string `json:"maskedAccountNumber"`
	RegistrationDate    string `json:"registrationDate"`
}
