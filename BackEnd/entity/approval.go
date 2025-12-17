package entity

import (
	"time"
	"gorm.io/gorm"
)

type Approval struct {
	gorm.Model

	ApproveAt time.Time `json:"approve_at"`
	Comment   string    `json:"comment"`

	// 1. User
	UserID uint   `json:"user_id"`
	User   *Users `gorm:"foreignKey:UserID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"user"`

	ActivityID uint      `json:"activity_id"` 
	Activity   *Activity `gorm:"foreignKey:ActivityID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"activity"` 

	// 3. Attachment (มาจาก PetitionAttachment)
	AttachmentID       uint                `json:"attachment_id"`
	PetitionAttachment *PetitionAttachment `gorm:"foreignKey:AttachmentID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"petition_attachment"`

	// 4. Status
	StatusID uint    `json:"status_id"`
	Status   *Status `gorm:"foreignKey:StatusID" json:"status"`
}