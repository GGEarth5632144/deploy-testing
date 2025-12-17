package entity

import (
	"time"
	"gorm.io/gorm"
)

// แนะนำใช้ Activity (เอกพจน์)
type Activity struct {
	gorm.Model

	
	RegisterOpenAt  time.Time `json:"register_open_at"`  
	RegisterCloseAt time.Time `json:"register_close_at"`
	
	Location string `json:"location"`

	MaxParticipants     uint `json:"max_participants"`
	CurrentParticipants uint `json:"current_participants"` 

	VisibilityStatus string `json:"visibility_status"` 

	Name   string  `json:"name"`
	Budget float64 `json:"budget"`

	// --- Relationship ---

	// 1. User (คนสร้างกิจกรรม)
	CreatedByID uint   `json:"created_by_id"`
	User        *Users `gorm:"foreignKey:CreatedByID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"user"`

	// 2. Club (กิจกรรมของชมรมไหน)
	ClubID uint  `json:"club_id"`
	Club   *Club `gorm:"foreignKey:ClubID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"club"`


	AttachmentID       uint                `json:"attachment_id"`
	PetitionAttachment *PetitionAttachment `gorm:"foreignKey:AttachmentID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"petition_attachment"`
}