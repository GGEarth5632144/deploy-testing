package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestClubTypeValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้อง (มีชื่อประเภท)
	t.Run("should pass when name is present", func(t *testing.T) {
		ct := entity.ClubType{
			Name: "Academic", // ✅ มีค่า
		}
		err := ct.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: ชื่อประเภทเป็นค่าว่าง
	t.Run("should fail if name is missing", func(t *testing.T) {
		ct := entity.ClubType{
			Name: "", // ❌ ว่าง
		}
		err := ct.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("club type name is required"))
	})
}