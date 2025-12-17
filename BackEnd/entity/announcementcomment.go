package entity

import (
	"gorm.io/gorm"
)

type AnnouncementComment struct {
	gorm.Model
	
	CommentText string `gorm:"type:text" json:"comment_text"` 

	// --- Relationships ---

	AnnouncementID uint          `json:"announcement_id"`
	Announcement   *Announcement `gorm:"foreignKey:AnnouncementID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"announcement"`

	UserID uint   `json:"user_id"`
	User   *Users `gorm:"foreignKey:UserID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"user"` 

}