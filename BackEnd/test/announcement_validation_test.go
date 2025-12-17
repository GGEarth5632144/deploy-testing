package entity_test

import (
	"testing"
	"time"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestAnnouncementValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		announcement := entity.Announcement{
			Title:       "Club Meeting",
			Content:     "We will have a meeting at 5 PM.",
			ClubID:      1,
			CategoryID:  1,
			PublishedAt: time.Now(),
		}
		err := announcement.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: Title เป็นค่าว่าง
	t.Run("should fail if title is missing", func(t *testing.T) {
		announcement := entity.Announcement{
			Title:       "", // ❌ ว่าง
			Content:     "Details...",
			ClubID:      1,
			CategoryID:  1,
			PublishedAt: time.Now(),
		}
		err := announcement.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("title is required"))
	})

	// Case 3: Content เป็นค่าว่าง
	t.Run("should fail if content is missing", func(t *testing.T) {
		announcement := entity.Announcement{
			Title:       "News",
			Content:     "", // ❌ ว่าง
			ClubID:      1,
			CategoryID:  1,
			PublishedAt: time.Now(),
		}
		err := announcement.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("content is required"))
	})

	// Case 4: ClubID เป็น 0
	t.Run("should fail if club id is missing", func(t *testing.T) {
		announcement := entity.Announcement{
			Title:       "News",
			Content:     "Details...",
			ClubID:      0, // ❌
			CategoryID:  1,
			PublishedAt: time.Now(),
		}
		err := announcement.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("club id is required"))
	})

	// Case 5: CategoryID เป็น 0
	t.Run("should fail if category id is missing", func(t *testing.T) {
		announcement := entity.Announcement{
			Title:       "News",
			Content:     "Details...",
			ClubID:      1,
			CategoryID:  0, // ❌
			PublishedAt: time.Now(),
		}
		err := announcement.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("category id is required"))
	})

	// Case 6: PublishedAt ไม่ได้ระบุ (Zero Time)
	t.Run("should fail if published date is missing", func(t *testing.T) {
		announcement := entity.Announcement{
			Title:      "News",
			Content:    "Details...",
			ClubID:     1,
			CategoryID: 1,
			// PublishedAt ไม่ใส่
		}
		err := announcement.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("published date is required"))
	})
}