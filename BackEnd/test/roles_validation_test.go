package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod
	. "github.com/onsi/gomega"
)

func TestRolesValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้อง (มีชื่อ Role)
	t.Run("should pass when role name is present", func(t *testing.T) {
		role := entity.Roles{
			Role: "Admin", // ✅ มีค่า
		}
		err := role.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: ชื่อ Role เป็นค่าว่าง
	t.Run("should fail if role name is missing", func(t *testing.T) {
		role := entity.Roles{
			Role: "", // ❌ ว่าง
		}
		err := role.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("role name is required"))
	})
}