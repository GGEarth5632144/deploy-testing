package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestPetitionValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		petition := entity.Petition{
			Title:          "Request for Budget",
			Detail:         "We need budget for the upcoming event.",
			PetitionTypeID: 1,
			FormID:         5,
		}
		err := petition.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: Title เป็นค่าว่าง
	t.Run("should fail if title is missing", func(t *testing.T) {
		petition := entity.Petition{
			Title:          "", // ❌ ว่าง
			Detail:         "Details...",
			PetitionTypeID: 1,
			FormID:         5,
		}
		err := petition.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("title is required"))
	})

	// Case 3: Detail เป็นค่าว่าง
	t.Run("should fail if detail is missing", func(t *testing.T) {
		petition := entity.Petition{
			Title:          "Title...",
			Detail:         "", // ❌ ว่าง
			PetitionTypeID: 1,
			FormID:         5,
		}
		err := petition.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("detail is required"))
	})

	// Case 4: PetitionTypeID เป็น 0
	t.Run("should fail if petition type is missing", func(t *testing.T) {
		petition := entity.Petition{
			Title:          "Title...",
			Detail:         "Details...",
			PetitionTypeID: 0, // ❌
			FormID:         5,
		}
		err := petition.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("petition type is required"))
	})

	// Case 5: FormID เป็น 0
	t.Run("should fail if form id is missing", func(t *testing.T) {
		petition := entity.Petition{
			Title:          "Title...",
			Detail:         "Details...",
			PetitionTypeID: 1,
			FormID:         0, // ❌
		}
		err := petition.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("form id is required"))
	})
}