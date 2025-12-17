package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestPetitionTypeValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้อง (มีชื่อประเภท)
	t.Run("should pass when name is present", func(t *testing.T) {
		pt := entity.PetitionType{
			Name: "General Request", // ✅ มีค่า
		}
		err := pt.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: ชื่อประเภทเป็นค่าว่าง
	t.Run("should fail if name is missing", func(t *testing.T) {
		pt := entity.PetitionType{
			Name: "", // ❌ ว่าง
		}
		err := pt.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("petition type name is required"))
	})
}