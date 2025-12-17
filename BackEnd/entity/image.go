package entity

import (
	"gorm.io/gorm"
)

type Image struct {
	gorm.Model
	ImageURL string `json:"image_url"`

	MessageID uint     `json:"message_id"`
	// เพิ่ม Cascade: ลบ Message -> ลบ Image
	Message   *Message `gorm:"foreignKey:MessageID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"message"`
}
