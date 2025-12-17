package entity_test

import (
	"testing"
	"time"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestApprovalValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		approval := entity.Approval{
			ApproveAt:    time.Now(),
			Comment:      "Approved, good to go.",
			UserID:       1,
			ActivityID:   10,
			AttachmentID: 5,
			StatusID:     2, // e.g., Approved
		}
		err := approval.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: ApproveAt ไม่ได้ระบุ (Zero Time)
	t.Run("should fail if approval time is missing", func(t *testing.T) {
		approval := entity.Approval{
			// ApproveAt ไม่ใส่
			Comment:      "OK",
			UserID:       1,
			ActivityID:   10,
			AttachmentID: 5,
			StatusID:     2,
		}
		err := approval.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("approval time is required"))
	})

	// Case 3: Comment เป็นค่าว่าง
	t.Run("should fail if comment is missing", func(t *testing.T) {
		approval := entity.Approval{
			ApproveAt:    time.Now(),
			Comment:      "", // ❌ ว่าง
			UserID:       1,
			ActivityID:   10,
			AttachmentID: 5,
			StatusID:     2,
		}
		err := approval.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("comment is required"))
	})

	// Case 4: UserID เป็น 0
	t.Run("should fail if approver (user) is missing", func(t *testing.T) {
		approval := entity.Approval{
			ApproveAt:    time.Now(),
			Comment:      "OK",
			UserID:       0, // ❌
			ActivityID:   10,
			AttachmentID: 5,
			StatusID:     2,
		}
		err := approval.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("approver (user) is required"))
	})

	// Case 5: ActivityID เป็น 0
	t.Run("should fail if activity id is missing", func(t *testing.T) {
		approval := entity.Approval{
			ApproveAt:    time.Now(),
			Comment:      "OK",
			UserID:       1,
			ActivityID:   0, // ❌
			AttachmentID: 5,
			StatusID:     2,
		}
		err := approval.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("activity id is required"))
	})

	// Case 6: AttachmentID เป็น 0
	t.Run("should fail if attachment id is missing", func(t *testing.T) {
		approval := entity.Approval{
			ApproveAt:    time.Now(),
			Comment:      "OK",
			UserID:       1,
			ActivityID:   10,
			AttachmentID: 0, // ❌
			StatusID:     2,
		}
		err := approval.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("petition attachment id is required"))
	})

	// Case 7: StatusID เป็น 0
	t.Run("should fail if status id is missing", func(t *testing.T) {
		approval := entity.Approval{
			ApproveAt:    time.Now(),
			Comment:      "OK",
			UserID:       1,
			ActivityID:   10,
			AttachmentID: 5,
			StatusID:     0, // ❌
		}
		err := approval.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("status id is required"))
	})
}