package entity_test

import (
	"testing"
	"time"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestExpenseValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		expense := entity.Expense{
			ExpenseName: "Buy Water",
			Category:    "Consumables",
			Amount:      100,
			Date:        time.Now(),
		}
		err := expense.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: ExpenseName เป็นค่าว่าง
	t.Run("should fail if expense name is missing", func(t *testing.T) {
		expense := entity.Expense{
			ExpenseName: "", // ❌ ว่าง
			Category:    "Consumables",
			Amount:      100,
			Date:        time.Now(),
		}
		err := expense.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("expense name is required"))
	})

	// Case 3: Category เป็นค่าว่าง
	t.Run("should fail if category is missing", func(t *testing.T) {
		expense := entity.Expense{
			ExpenseName: "Buy Water",
			Category:    "", // ❌ ว่าง
			Amount:      100,
			Date:        time.Now(),
		}
		err := expense.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("category is required"))
	})

	// Case 4: Amount เป็น 0 (ต้อง > 0)
	t.Run("should fail if amount is zero or negative", func(t *testing.T) {
		expense := entity.Expense{
			ExpenseName: "Buy Water",
			Category:    "Consumables",
			Amount:      0, // ❌
			Date:        time.Now(),
		}
		err := expense.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("amount must be greater than 0"))
	})

	// Case 5: Date ไม่ได้ระบุ (Zero Time)
	t.Run("should fail if date is missing", func(t *testing.T) {
		expense := entity.Expense{
			ExpenseName: "Buy Water",
			Category:    "Consumables",
			Amount:      100,
			// Date ไม่ใส่
		}
		err := expense.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("expense date is required"))
	})
}