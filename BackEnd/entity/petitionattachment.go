package entity

import (
	"time"
	"gorm.io/gorm"
)

type PetitionAttachment struct {
	gorm.Model
	
	SubmittedAt time.Time `json:"submitted_at"` 

	FormData string `gorm:"type:text" json:"form_data"`

	UserID uint   `json:"user_id"`
	User   *Users `gorm:"foreignKey:UserID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"user"`

	ClubID uint  `json:"club_id"`
	Club   *Club `gorm:"foreignKey:ClubID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"club"`

	PetitionID uint      `json:"petition_id"`
	Petition   *Petition `gorm:"foreignKey:PetitionID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"petition"`

    // 🔥 แก้ตรงนี้: ใช้ *uint เพื่อให้เป็น null ได้ (เพราะตอนยื่นเอกสาร ยังไม่มีการอนุมัติ)
	ApprovalID *uint     `json:"approve_id"`
	Approval   *Approval `gorm:"foreignKey:ApprovalID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"approval"`

	StatusID uint    `json:"status_id"`
	Status   *Status `gorm:"foreignKey:StatusID" json:"status"` 
}