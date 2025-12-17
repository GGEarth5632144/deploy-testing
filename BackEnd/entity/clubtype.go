package entity

import (
	"gorm.io/gorm"
)

type ClubType struct {
	gorm.Model
	Name string `json:"name"` 
}
