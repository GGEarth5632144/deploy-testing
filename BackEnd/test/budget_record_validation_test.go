package entity_test

import (
	"testing"
	"time"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestBudgetRecordValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		budget := entity.BudgetRecord{
			AmountSpent: 5000,
			ApproveAt:   time.Now(),
			ActivityID:  1,
			StatusID:    1,
			ExpenseID:   1,
		}
		err := budget.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: AmountSpent เป็น 0 (ต้อง > 0)
	t.Run("should fail if amount spent is zero or negative", func(t *testing.T) {
		budget := entity.BudgetRecord{
			AmountSpent: 0, // ❌
			ApproveAt:   time.Now(),
			ActivityID:  1,
			StatusID:    1,
			ExpenseID:   1,
		}
		err := budget.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("amount spent must be greater than 0"))
	})

	// Case 3: ApproveAt ไม่ได้ระบุ (Zero Time)
	t.Run("should fail if approve time is missing", func(t *testing.T) {
		budget := entity.BudgetRecord{
			AmountSpent: 5000,
			// ApproveAt ไม่ใส่ (Zero)
			ActivityID:  1,
			StatusID:    1,
			ExpenseID:   1,
		}
		err := budget.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("approve time is required"))
	})

	// Case 4: ActivityID เป็น 0
	t.Run("should fail if activity id is missing", func(t *testing.T) {
		budget := entity.BudgetRecord{
			AmountSpent: 5000,
			ApproveAt:   time.Now(),
			ActivityID:  0, // ❌
			StatusID:    1,
			ExpenseID:   1,
		}
		err := budget.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("activity id is required"))
	})

	// Case 5: StatusID เป็น 0
	t.Run("should fail if status id is missing", func(t *testing.T) {
		budget := entity.BudgetRecord{
			AmountSpent: 5000,
			ApproveAt:   time.Now(),
			ActivityID:  1,
			StatusID:    0, // ❌
			ExpenseID:   1,
		}
		err := budget.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("status id is required"))
	})

	// Case 6: ExpenseID เป็น 0
	t.Run("should fail if expense id is missing", func(t *testing.T) {
		budget := entity.BudgetRecord{
			AmountSpent: 5000,
			ApproveAt:   time.Now(),
			ActivityID:  1,
			StatusID:    1,
			ExpenseID:   0, // ❌
		}
		err := budget.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("expense id is required"))
	})
}