package entity

import (
	"gorm.io/gorm"
)

type Message struct {
	gorm.Model
	Content string `json:"content"`
	Type    string `json:"type"` // "text", "image", "file"

	IsDeleted bool `json:"is_deleted" gorm:"default:false"`
	IsEdited  bool `json:"is_edited" gorm:"default:false"`

	UserID uint   `json:"user_id"`
	User   *Users `gorm:"foreignKey:UserID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"user"`

	ChannelID uint `json:"channel_id"`
	// เพิ่ม Cascade: ลบ Channel -> ลบ Message
	Channel *Channel `gorm:"foreignKey:ChannelID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"channel"`

	Histories []MessageHistory `gorm:"foreignKey:MessageID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"histories"`
}

type MessageHistory struct {
	gorm.Model
	Content   string `json:"content"`
	MessageID uint   `json:"message_id"`
}
