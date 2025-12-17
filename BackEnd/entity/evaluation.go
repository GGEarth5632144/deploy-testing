package entity

import (
	"gorm.io/gorm"
)

type Evaluation struct {
	gorm.Model
	Rating        uint   `json:"rating"`          // คะแนนภาพรวม
	ContentRating uint   `json:"content_rating"`  // คะแนนเนื้อหา
	OrgRating     uint   `json:"org_rating"`      // คะแนนการจัดงาน (Organization)
	EngageRating  uint   `json:"engage_rating"`   // คะแนนการมีส่วนร่วม
	Comment       string `gorm:"type:text" json:"comment"` // คอมเมนต์ (ใช้ text เผื่อพิมพ์ยาว)

	// --- Relationship ---

	// 1. User (คนประเมิน)
	UserID uint   `json:"user_id"`
	User   *Users `gorm:"foreignKey:UserID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"user"`

	// 2. Activity (ประเมินกิจกรรมไหน)
	ActivityID uint      `json:"activity_id"`
	Activity   *Activity `gorm:"foreignKey:ActivityID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"activity"`

	AttendenceID uint      `json:"attendence_id"`
	Attendence  *Attendence `gorm:"foreignKey:AttendenceID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"attendence"`

	ActivityRegistrationID uint                  `json:"activity_registration_id"`
	ActivityRegistration   *ActivityRegistration `gorm:"foreignKey:ActivityRegistrationID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"activity_registration"`
}