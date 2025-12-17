package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestPetitionLogValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		log := entity.PetitionLog{
			Action:     "Approved",
			Note:       "Document looks good",
			UserID:     1,
			PetitionID: 10,
		}
		err := log.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: Action เป็นค่าว่าง
	t.Run("should fail if action is missing", func(t *testing.T) {
		log := entity.PetitionLog{
			Action:     "", // ❌ ว่าง
			Note:       "Document looks good",
			UserID:     1,
			PetitionID: 10,
		}
		err := log.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("action is required"))
	})

	// Case 3: Note เป็นค่าว่าง
	t.Run("should fail if note is missing", func(t *testing.T) {
		log := entity.PetitionLog{
			Action:     "Rejected",
			Note:       "", // ❌ ว่าง
			UserID:     1,
			PetitionID: 10,
		}
		err := log.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("note/reason is required"))
	})

	// Case 4: UserID เป็น 0 (ไม่ระบุคนทำรายการ)
	t.Run("should fail if user id is missing", func(t *testing.T) {
		log := entity.PetitionLog{
			Action:     "Approved",
			Note:       "OK",
			UserID:     0, // ❌
			PetitionID: 10,
		}
		err := log.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("user id is required"))
	})

	// Case 5: PetitionID เป็น 0 (ไม่ระบุคำร้อง)
	t.Run("should fail if petition id is missing", func(t *testing.T) {
		log := entity.PetitionLog{
			Action:     "Approved",
			Note:       "OK",
			UserID:     1,
			PetitionID: 0, // ❌
		}
		err := log.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("petition id is required"))
	})
}