package entity

import (
	"gorm.io/gorm"
)

type ClubEditRequest struct {
	gorm.Model
	ClubID uint  `json:"club_id"`
	Club   *Club `gorm:"foreignKey:ClubID" json:"club"`

	// Fields that can be edited (Optional - check for non-empty to apply)
	ClubName    string `json:"club_name"`
	Description string `json:"description"`
	Logo        string `json:"logo"` // Path to new image file

	AdvisorID *uint `json:"advisor_id"` // Pointer to allow null if not changing, or if removing? Actually logic will be: if value provided, change it.
	// For Advisor, we might want to send the actual ID or 0 if unchanged.
	// Let's stick to simple: Front end sends current values if unchanged, or new values if changed.
	// OR better: Front end sends the whole object state desired.

	// Let's refine: The request contains the *Desired State*.
	// However, to know if advisor changed, we compare with current Club.

	// Actually, let's keep it simple. Store the string/int values.
	// If the Admin approves, we just overwrite Club's values with these.

	RequestDate string `json:"request_date"` // Or just use CreatedAt

	Status      string `json:"status"` // "Pending", "Approved", "Rejected"
	AdminReason string `json:"admin_reason"`
}
