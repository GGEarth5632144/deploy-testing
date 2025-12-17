package entity

import (
    "gorm.io/gorm"
)

// Petition ในที่นี้จะทำหน้าที่เป็น "Template" หรือ "Catalog"
type Petition struct {
    gorm.Model
    
    Title  string `json:"title"`
    Detail string `json:"detail"`

    // Type: ประเภทของคำร้อง (กิจกรรม, งบประมาณ ฯลฯ)
    PetitionTypeID uint          `json:"petition_type_id"`
    PetitionType   *PetitionType `gorm:"foreignKey:PetitionTypeID" json:"petition_type"`

    // Form: แบบฟอร์มที่ผูกกับคำร้องนี้ (1 Petition มี 1 Form)
    FormID uint  `json:"form_id"`
    Form   *Form `gorm:"foreignKey:FormID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"form"`
}