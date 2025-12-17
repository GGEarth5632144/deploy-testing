package entity

import (
	"time"
	"gorm.io/gorm"
)

type Announcement struct {
	gorm.Model
	
	// แก้เป็นตัวใหญ่ทั้งหมด + เพิ่ม JSON Tag
	Title          string    `json:"title"`
	Content        string    `gorm:"type:longtext" json:"content"` 
	PublishedAt    time.Time `json:"published_at"`
	CoverImagePath string    `json:"cover_image_path"` 

	// --- Relationships ---

	ClubID uint  `json:"club_id"`
	Club   *Club `gorm:"foreignKey:ClubID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"club"`

	CategoryID uint                  `json:"category_id"`
	Category   *AnnouncementCategory `gorm:"foreignKey:CategoryID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"category"`
}