package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestImageValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		image := entity.Image{
			ImageURL:  "https://example.com/photo.jpg",
			MessageID: 10,
		}
		err := image.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: ImageURL เป็นค่าว่าง
	t.Run("should fail if image url is missing", func(t *testing.T) {
		image := entity.Image{
			ImageURL:  "", // ❌ ว่าง
			MessageID: 10,
		}
		err := image.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("image url is required"))
	})

	// Case 3: MessageID เป็น 0
	t.Run("should fail if message id is missing", func(t *testing.T) {
		image := entity.Image{
			ImageURL:  "https://example.com/photo.jpg",
			MessageID: 0, // ❌
		}
		err := image.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("message id is required"))
	})
}