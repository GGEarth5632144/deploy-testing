package entity

import (
	"time"
	"gorm.io/gorm"
)

type Expense struct {
	gorm.Model
	ExpenseName string    `json:"expense_name"` 
	Category    string    `json:"category"`     // หรือจะทำเป็น Table "ExpenseCategory" แยกก็ได้ครับถ้าอยากให้เป็นมาตรฐาน
	Amount      uint      `json:"amount"`       // ถ้ามีทศนิยมอย่าลืมเปลี่ยนเป็น float64 นะครับ
	Date        time.Time `json:"date"`
}