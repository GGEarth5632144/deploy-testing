package entity

import (
    "gorm.io/gorm"
)

// แก้ชื่อเป็น PetitionLog (L ใหญ่)
type PetitionLog struct {
    gorm.Model
    Action string `json:"action"` 
    Note   string `json:"note"`   
    
    // ไม่ต้องมี ActionTime ใช้ CreatedAt ของ gorm.Model ได้เลย

    UserID uint  `json:"user_id"`
    User   *Users `gorm:"foreignKey:UserID" json:"user"` 

    PetitionID uint      `json:"petition_id"`
    // Comment: ลบ Petition -> ลบ Log นี้ทิ้งด้วย
    Petition   *Petition `gorm:"foreignKey:PetitionID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"petition"`
}
