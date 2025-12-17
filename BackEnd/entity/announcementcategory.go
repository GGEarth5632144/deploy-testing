package entity

import (
    "gorm.io/gorm"
)

type AnnouncementCategory struct {
    gorm.Model
    Name string `json:"name"`
}