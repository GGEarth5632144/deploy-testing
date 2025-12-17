package entity_test

import (
	"testing"
	"time"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestPetitionAttachmentValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		pa := entity.PetitionAttachment{
			UserID:      1,
			ClubID:      5,
			PetitionID:  10,
			StatusID:    1,
			SubmittedAt: time.Now(), // เวลาปัจจุบัน
		}
		err := pa.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: UserID เป็น 0
	t.Run("should fail if user id is missing", func(t *testing.T) {
		pa := entity.PetitionAttachment{
			UserID:      0, // ❌
			ClubID:      5,
			PetitionID:  10,
			StatusID:    1,
			SubmittedAt: time.Now(),
		}
		err := pa.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("user id is required"))
	})

	// Case 3: ClubID เป็น 0
	t.Run("should fail if club id is missing", func(t *testing.T) {
		pa := entity.PetitionAttachment{
			UserID:      1,
			ClubID:      0, // ❌
			PetitionID:  10,
			StatusID:    1,
			SubmittedAt: time.Now(),
		}
		err := pa.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("club id is required"))
	})

	// Case 4: PetitionID เป็น 0
	t.Run("should fail if petition id is missing", func(t *testing.T) {
		pa := entity.PetitionAttachment{
			UserID:      1,
			ClubID:      5,
			PetitionID:  0, // ❌
			StatusID:    1,
			SubmittedAt: time.Now(),
		}
		err := pa.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("petition id is required"))
	})

	// Case 5: StatusID เป็น 0
	t.Run("should fail if status id is missing", func(t *testing.T) {
		pa := entity.PetitionAttachment{
			UserID:      1,
			ClubID:      5,
			PetitionID:  10,
			StatusID:    0, // ❌
			SubmittedAt: time.Now(),
		}
		err := pa.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("status id is required"))
	})

	// Case 6: SubmittedAt ไม่ได้ระบุ (Zero Time)
	t.Run("should fail if submitted time is zero", func(t *testing.T) {
		pa := entity.PetitionAttachment{
			UserID:      1,
			ClubID:      5,
			PetitionID:  10,
			StatusID:    1,
			// SubmittedAt ไม่ใส่ (เป็น Zero value)
		}
		err := pa.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("submitted time is required"))
	})

	// Case 7: SubmittedAt เป็นเวลาในอนาคต
	t.Run("should fail if submitted time is in the future", func(t *testing.T) {
		pa := entity.PetitionAttachment{
			UserID:      1,
			ClubID:      5,
			PetitionID:  10,
			StatusID:    1,
			SubmittedAt: time.Now().Add(24 * time.Hour), // ❌ พรุ่งนี้
		}
		err := pa.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("submitted time cannot be in the future"))
	})
}