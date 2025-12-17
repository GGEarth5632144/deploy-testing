package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestFormValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้อง (มีชื่อและข้อมูลครบ)
	t.Run("should pass when name and form data are present", func(t *testing.T) {
		form := entity.Form{
			Name:     "Club Registration Form",
			FormData: `{"field1": "text", "field2": "number"}`, // สมมติเป็น JSON string นะ
		}
		err := form.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: ชื่อฟอร์มเป็นค่าว่าง
	t.Run("should fail if name is missing", func(t *testing.T) {
		form := entity.Form{
			Name:     "", // ❌ ว่าง
			FormData: `{"field1": "text"}`,
		}
		err := form.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("form name is required"))
	})

	// Case 3: ข้อมูลฟอร์มเป็นค่าว่าง
	t.Run("should fail if form data is missing", func(t *testing.T) {
		form := entity.Form{
			Name:     "Club Registration Form",
			FormData: "", // ❌ ว่าง
		}
		err := form.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("form data is required"))
	})
}