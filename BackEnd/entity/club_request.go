package entity

import (
	"gorm.io/gorm"
)

type ClubRegistrationRequest struct {
	gorm.Model
	ClubName    string `json:"club_name"`
	Description string `json:"description"`
	Logo        string `json:"logo"`

	// Foreign Keys
	ClubTypeID uint      `json:"club_type_id"`
	ClubType   *ClubType `gorm:"foreignKey:ClubTypeID" json:"club_type"`

	LeaderID uint   `json:"leader_id"`
	Leader   *Users `gorm:"foreignKey:LeaderID" json:"leader"`

	AdvisorID uint   `json:"advisor_id"`
	Advisor   *Users `gorm:"foreignKey:AdvisorID" json:"advisor"`

	Status      string `json:"status"`       // "Pending", "Approved", "Rejected"
	AdminReason string `json:"admin_reason"` // Reason for rejection

	Members []ClubRequestMember `gorm:"foreignKey:ClubRegistrationRequestID" json:"members"`

	CreatedClubID *uint `json:"created_club_id"`
	CreatedClub   *Club `gorm:"foreignKey:CreatedClubID" json:"created_club"`
}

type ClubRequestMember struct {
	gorm.Model
	ClubRegistrationRequestID uint                     `json:"club_registration_request_id"`
	ClubRegistrationRequest   *ClubRegistrationRequest `gorm:"foreignKey:ClubRegistrationRequestID" json:"club_registration_request"`

	UserID uint   `json:"user_id"`
	User   *Users `gorm:"foreignKey:UserID" json:"user"`

	Position      string `json:"position"`
	Name          string `json:"name"`
	StudentCardID string `json:"student_card_id"`
}
