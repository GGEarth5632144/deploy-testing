package entity

import (
	"time"

	"gorm.io/gorm"
)

type Club struct {
	gorm.Model
	ClubName    string    `json:"club_name"`
	Description string    `json:"description"`
	Logo        string    `json:"logo"` // Path to image file
	Established time.Time `json:"established"`
	MemberCount uint      `json:"member_count"`

	// Foreign Keys
	StatusID uint    `json:"status_id"`
	Status   *Status `gorm:"foreignKey:StatusID" json:"status"`

	ClubTypeID uint      `json:"clubtype_id"`
	ClubType   *ClubType `gorm:"foreignKey:ClubTypeID" json:"club_type"`

	AdvisorID uint   `json:"advisor_id"`
	Advisor   *Users `gorm:"foreignKey:AdvisorID" json:"advisor"`
}
