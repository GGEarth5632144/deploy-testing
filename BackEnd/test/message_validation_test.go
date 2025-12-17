package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestMessageValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		msg := entity.Message{
			Content:   "Hello everyone!",
			UserID:    1,
			ChannelID: 5,
		}
		err := msg.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: Content เป็นค่าว่าง
	t.Run("should fail if content is missing", func(t *testing.T) {
		msg := entity.Message{
			Content:   "", // ❌ ว่าง
			UserID:    1,
			ChannelID: 5,
		}
		err := msg.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("message content is required"))
	})

	// Case 3: UserID เป็น 0
	t.Run("should fail if user id is missing", func(t *testing.T) {
		msg := entity.Message{
			Content:   "Hello",
			UserID:    0, // ❌
			ChannelID: 5,
		}
		err := msg.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("user id is required"))
	})

	// Case 4: ChannelID เป็น 0
	t.Run("should fail if channel id is missing", func(t *testing.T) {
		msg := entity.Message{
			Content:   "Hello",
			UserID:    1,
			ChannelID: 0, // ❌
		}
		err := msg.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("channel id is required"))
	})
}