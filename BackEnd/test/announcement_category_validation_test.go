package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestAnnouncementCategoryValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้อง (มีชื่อหมวดหมู่)
	t.Run("should pass when category name is present", func(t *testing.T) {
		category := entity.AnnouncementCategory{
			Name: "News", // ✅ มีค่า
		}
		err := category.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: ชื่อหมวดหมู่เป็นค่าว่าง
	t.Run("should fail if category name is missing", func(t *testing.T) {
		category := entity.AnnouncementCategory{
			Name: "", // ❌ ว่าง
		}
		err := category.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("category name is required"))
	})
}