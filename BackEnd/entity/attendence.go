package entity

import (
	"gorm.io/gorm"
)

type Attendence struct {
	gorm.Model
	CheckedIn string `json:"checkin"`//ถ้าจะเก็บแค่เวลาก็ใช้แค่ string ก็พอนิ

	// --- Relationships ---

	ActivityID uint      `json:"activity_id"`
	Activity   *Activity `gorm:"foreignKey:ActivityID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"activity"`

	UserID uint   `json:"user_id"`
	User   *Users `gorm:"foreignKey:UserID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"user"`

	StatusID uint    `json:"status_id"`
	Status   *Status `gorm:"foreignKey:StatusID" json:"status"`
}