package entity

import (
	"gorm.io/gorm"
)

type AnnouncementReaction struct {
	gorm.Model
	
	// แก้ JSON Tag และตัด type:text ออก (เพราะคำว่า Like/Love มันสั้นนิดเดียว)
	ReactionType string `json:"reaction_type"` 
	
	// ลบ ReactedAT ทิ้ง เพราะใช้ CreatedAt ของ gorm.Model แทนได้เลย

	// --- Relationships ---

	AnnouncementID uint          `json:"announcement_id"`
	Announcement   *Announcement `gorm:"foreignKey:AnnouncementID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"announcement"`

	UserID uint   `json:"user_id"`
	User   *Users `gorm:"foreignKey:UserID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"user"` 
}