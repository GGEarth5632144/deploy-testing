package entity

import (
	"gorm.io/gorm"
)

type PetitionType struct {
	gorm.Model
	Name string `json:"name"`
}
