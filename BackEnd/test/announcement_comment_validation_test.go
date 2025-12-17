package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestAnnouncementCommentValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		comment := entity.AnnouncementComment{
			CommentText:    "This is a great announcement!",
			AnnouncementID: 10,
			UserID:         1,
		}
		err := comment.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: CommentText เป็นค่าว่าง
	t.Run("should fail if comment text is missing", func(t *testing.T) {
		comment := entity.AnnouncementComment{
			CommentText:    "", // ❌ ว่าง
			AnnouncementID: 10,
			UserID:         1,
		}
		err := comment.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("comment text is required"))
	})

	// Case 3: AnnouncementID เป็น 0
	t.Run("should fail if announcement id is missing", func(t *testing.T) {
		comment := entity.AnnouncementComment{
			CommentText:    "Nice!",
			AnnouncementID: 0, // ❌
			UserID:         1,
		}
		err := comment.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("announcement id is required"))
	})

	// Case 4: UserID เป็น 0
	t.Run("should fail if user id is missing", func(t *testing.T) {
		comment := entity.AnnouncementComment{
			CommentText:    "Nice!",
			AnnouncementID: 10,
			UserID:         0, // ❌
		}
		err := comment.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("user id is required"))
	})
}