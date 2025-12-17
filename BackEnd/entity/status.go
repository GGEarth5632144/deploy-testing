package entity

import (
	"gorm.io/gorm"
)

type Status struct {
	gorm.Model
	Name string `json:"name"` // ใช้ Name สื่อความหมายชัดกว่า Status
}
