package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestClubValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		club := entity.Club{
			ClubName:    "Music Club",
			Description: "For music lovers",
			ClubTypeID:  1,
			AdvisorID:   5,
			StatusID:    1,
		}
		err := club.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: ClubName เป็นค่าว่าง
	t.Run("should fail if club name is missing", func(t *testing.T) {
		club := entity.Club{
			ClubName:    "", // ❌ ว่าง
			Description: "Description...",
			ClubTypeID:  1,
			AdvisorID:   5,
			StatusID:    1,
		}
		err := club.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("club name is required"))
	})

	// Case 3: Description เป็นค่าว่าง
	t.Run("should fail if description is missing", func(t *testing.T) {
		club := entity.Club{
			ClubName:    "Music Club",
			Description: "", // ❌ ว่าง
			ClubTypeID:  1,
			AdvisorID:   5,
			StatusID:    1,
		}
		err := club.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("description is required"))
	})

	// Case 4: ClubTypeID เป็น 0
	t.Run("should fail if club type is missing", func(t *testing.T) {
		club := entity.Club{
			ClubName:    "Music Club",
			Description: "Desc...",
			ClubTypeID:  0, // ❌
			AdvisorID:   5,
			StatusID:    1,
		}
		err := club.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("club type is required"))
	})

	// Case 5: AdvisorID เป็น 0
	t.Run("should fail if advisor is missing", func(t *testing.T) {
		club := entity.Club{
			ClubName:    "Music Club",
			Description: "Desc...",
			ClubTypeID:  1,
			AdvisorID:   0, // ❌
			StatusID:    1,
		}
		err := club.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("advisor is required"))
	})

	// Case 6: StatusID เป็น 0
	t.Run("should fail if status is missing", func(t *testing.T) {
		club := entity.Club{
			ClubName:    "Music Club",
			Description: "Desc...",
			ClubTypeID:  1,
			AdvisorID:   5,
			StatusID:    0, // ❌
		}
		err := club.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("status is required"))
	})
}