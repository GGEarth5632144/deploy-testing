package entity

import "gorm.io/gorm"

type ClubMember struct {
	gorm.Model
	ClubID        uint   `json:"club_id"`
	Club          *Club  `gorm:"foreignKey:ClubID" json:"club"`
	UserID        uint   `json:"user_id"`
	User          *Users `gorm:"foreignKey:UserID" json:"user"`
	StudentCardID string `json:"student_card_id"`
	Name          string `json:"name"`
	Position      string `json:"position"`
}
