package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestGendersValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้อง (มีชื่อเพศ)
	t.Run("should pass when gender is present", func(t *testing.T) {
		gender := entity.Genders{
			Gender: "Male", // ✅ มีค่า
		}
		err := gender.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: ชื่อเพศเป็นค่าว่าง
	t.Run("should fail if gender is missing", func(t *testing.T) {
		gender := entity.Genders{
			Gender: "", // ❌ ว่าง
		}
		err := gender.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("gender is required"))
	})
}