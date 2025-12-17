package entity

import (
    "gorm.io/gorm"
)

// เปลี่ยน Forms -> Form (เอกพจน์)
type Form struct {
    gorm.Model
    
    Name string `json:"name"`

    // type:text เพื่อให้เก็บ JSON ได้
    FormData string `gorm:"type:text" json:"form_data"`
}
