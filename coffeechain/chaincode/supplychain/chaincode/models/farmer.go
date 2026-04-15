package models

type Farmer struct {
	DocType          string `json:"docType"`
	FarmerID         string `json:"farmerID"`
	FullName         string `json:"fullName"`
	NationalID       string `json:"nationalID"`
	PhoneNumber      string `json:"phoneNumber"`
	Location         string `json:"location"`
	FarmSizeHa       string `json:"farmSizeHa"`
	CollectionPoint  string `json:"collectionPoint"`
	RegistrationDate string `json:"registrationDate"`
	Status           string `json:"status"`
}
