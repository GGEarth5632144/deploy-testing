package entity_test

import (
	"testing"
	"time"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestActivityValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// เวลาพื้นฐานสำหรับ Happy Path
	openTime := time.Now().Add(1 * time.Hour)
	closeTime := time.Now().Add(48 * time.Hour)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data and logic are correct", func(t *testing.T) {
		activity := entity.Activity{
			Location:            "Main Auditorium",
			VisibilityStatus:    "Public",
			MaxParticipants:     100,
			CurrentParticipants: 10, // น้อยกว่า Max (ถูกต้อง)
			RegisterOpenAt:      openTime,
			RegisterCloseAt:     closeTime,
			CreatedByID:         1,
			ClubID:              1,
			AttachmentID:        1,
		}
		err := activity.Validate()
		g.Expect(err).To(BeNil())
	})
	
// --- Group 1: Basic Requirements Check ---

	// Case 2: Location เป็นค่าว่าง
	t.Run("should fail if location is missing", func(t *testing.T) {
		activity := entity.Activity{Location: "", MaxParticipants: 10, RegisterOpenAt: openTime, RegisterCloseAt: closeTime}
		err := activity.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("location is required"))
	})

	// Case 3: VisibilityStatus เป็นค่าว่าง
	t.Run("should fail if visibility status is missing", func(t *testing.T) {
		activity := entity.Activity{Location: "A", VisibilityStatus: "", MaxParticipants: 10, RegisterOpenAt: openTime, RegisterCloseAt: closeTime}
		err := activity.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("visibility status is required"))
	})

// --- Group 2: Numeric and Temporal Logic Check ---

	// Case 4: MaxParticipants เป็น 0 (ต้อง > 0)
	t.Run("should fail if max participants is zero", func(t *testing.T) {
		activity := entity.Activity{Location: "A", VisibilityStatus: "Public", MaxParticipants: 0, RegisterOpenAt: openTime, RegisterCloseAt: closeTime}
		err := activity.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("max participants must be greater than 0"))
	})

	// Case 5: Logic Fail - RegisterCloseAt อยู่ก่อน RegisterOpenAt
	t.Run("should fail if close time is before open time", func(t *testing.T) {
		activity := entity.Activity{Location: "A", VisibilityStatus: "Public", MaxParticipants: 10, RegisterOpenAt: closeTime, RegisterCloseAt: openTime} // ❌ Close ก่อน Open
		err := activity.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("register close time must be after open time"))
	})

	// Case 6: Logic Fail - CurrentParticipants เกิน Max (ถ้า Controller ไม่ได้ดักไว้)
	t.Run("should fail if participants exceeded maximum limit", func(t *testing.T) {
		activity := entity.Activity{Location: "A", VisibilityStatus: "Public", MaxParticipants: 10, CurrentParticipants: 11, RegisterOpenAt: openTime, RegisterCloseAt: closeTime} // ❌ 11 > 10
		err := activity.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("participants exceeded maximum limit"))
	})

// --- Group 3: Foreign Key Checks ---

	// Case 7: CreatedByID เป็น 0
	t.Run("should fail if creator id is missing", func(t *testing.T) {
		activity := entity.Activity{Location: "A", VisibilityStatus: "P", MaxParticipants: 10, RegisterOpenAt: openTime, RegisterCloseAt: closeTime, CreatedByID: 0, ClubID: 1, AttachmentID: 1}
		err := activity.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("creator (user) is required"))
	})

	// Case 8: ClubID เป็น 0
	t.Run("should fail if club id is missing", func(t *testing.T) {
		activity := entity.Activity{Location: "A", VisibilityStatus: "P", MaxParticipants: 10, RegisterOpenAt: openTime, RegisterCloseAt: closeTime, CreatedByID: 1, ClubID: 0, AttachmentID: 1}
		err := activity.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("club id is required"))
	})

	// Case 9: AttachmentID เป็น 0
	t.Run("should fail if petition attachment id is missing", func(t *testing.T) {
		activity := entity.Activity{Location: "A", VisibilityStatus: "P", MaxParticipants: 10, RegisterOpenAt: openTime, RegisterCloseAt: closeTime, CreatedByID: 1, ClubID: 1, AttachmentID: 0}
		err := activity.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("petition attachment id is required"))
	})
}