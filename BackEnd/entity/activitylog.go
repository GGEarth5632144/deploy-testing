package entity

import (
	"time"

	"gorm.io/gorm"
)

type ActivityLog struct {
	gorm.Model
	Action      string    `json:"action"`
	Description string    `json:"description"`
	UserID      uint      `json:"user_id"`
	User        *Users    `gorm:"foreignKey:UserID" json:"user"`
	ClubID      *uint     `json:"club_id"`
	Club        *Club     `gorm:"foreignKey:ClubID" json:"club"`
	Timestamp   time.Time `json:"timestamp" gorm:"index"`
}
