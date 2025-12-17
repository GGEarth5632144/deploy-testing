package entity

import (
	"time"
	"gorm.io/gorm"
)

type BudgetRecord struct {
	gorm.Model
	ApproveAt time.Time `json:"approve_at"`
	AmountSpent uint      `json:"amount_spent"` 

	// --- Relationships ---

	ActivityID uint      `json:"activity_id"`
	Activity   *Activity `gorm:"foreignKey:ActivityID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"activity"`

	StatusID uint    `json:"status_id"`
	Status   *Status `gorm:"foreignKey:StatusID" json:"status"`

	ExpenseID uint     `json:"expense_id"`
	Expense   *Expense `gorm:"foreignKey:ExpenseID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"expense"`
}
