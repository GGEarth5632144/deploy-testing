package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestFileValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		file := entity.File{
			FileURL:   "https://example.com/document.pdf",
			MessageID: 10,
		}
		err := file.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: FileURL เป็นค่าว่าง
	t.Run("should fail if file url is missing", func(t *testing.T) {
		file := entity.File{
			FileURL:   "", // ❌ ว่าง
			MessageID: 10,
		}
		err := file.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("file url is required"))
	})

	// Case 3: MessageID เป็น 0
	t.Run("should fail if message id is missing", func(t *testing.T) {
		file := entity.File{
			FileURL:   "https://example.com/document.pdf",
			MessageID: 0, // ❌
		}
		err := file.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("message id is required"))
	})
}