package entity

import (
	"time"

	"gorm.io/gorm"
)

type Users struct {
	gorm.Model

	Username  string    `json:"username"`
	Password  string    `json:"-"`
	Email     string    `json:"email"`
	FirstName string    `json:"firstname"`
	LastName  string    `json:"lastname"`

	Age      uint8     `json:"age"`
	BirthDay time.Time `json:"birthday"`

	RoleID uint   `json:"role_id"`
	Role   *Roles `gorm:"foreignKey:RoleID" json:"role"`

	GenderID uint      `json:"gender_id"`
	Gender   *Genders  `gorm:"foreignKey:GenderID" json:"gender"`
}


