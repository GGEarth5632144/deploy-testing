package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod
	. "github.com/onsi/gomega"
)

func TestStatusValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้อง (มีชื่อสถานะ)
	t.Run("should pass when status name is present", func(t *testing.T) {
		status := entity.Status{
			Name: "Pending", // ✅ มีค่า
		}
		err := status.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: ชื่อสถานะเป็นค่าว่าง
	t.Run("should fail if status name is missing", func(t *testing.T) {
		status := entity.Status{
			Name: "", // ❌ ว่าง
		}
		err := status.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("status name is required"))
	})
}