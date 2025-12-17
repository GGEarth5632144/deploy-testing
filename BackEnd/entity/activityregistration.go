package entity

import (
	"time"
	"gorm.io/gorm"
)

type ActivityRegistration struct {
	gorm.Model

	RegisterAt time.Time `json:"register_at"`
	

	CancelAt   time.Time `json:"cancel_at"` 


	Note       string    `json:"note"`      

	IsActive   bool      `json:"is_active"` 

	// --- Relationship ---

	// 1. User (คนมาลงทะเบียน)
	UserID uint   `json:"user_id"`
	User   *Users `gorm:"foreignKey:UserID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"user"`

	ActivityID uint      `json:"activity_id"`
	Activity   *Activity `gorm:"foreignKey:ActivityID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"activity"`

	StatusID uint    `json:"status_id"`
	Status   *Status `gorm:"foreignKey:StatusID" json:"status"`
}