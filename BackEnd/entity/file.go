package entity

import (
	"gorm.io/gorm"
)

type File struct {
	gorm.Model
	FileURL string `json:"file_url"`

	MessageID uint     `json:"message_id"`
	// เพิ่ม Cascade: ลบ Message -> ลบ File
	Message   *Message `gorm:"foreignKey:MessageID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"message"`
}
