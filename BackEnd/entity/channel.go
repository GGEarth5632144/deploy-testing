package entity

import (
	"gorm.io/gorm"
)

type Channel struct {
	gorm.Model
	ChannelName string `json:"channel_name"`
	
	ClubID uint  `json:"club_id"`
	// เพิ่ม Cascade: ลบ Club -> ลบ Channel
	Club   *Club `gorm:"foreignKey:ClubID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"club"`
}
