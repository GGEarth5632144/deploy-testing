package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestChannelValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		channel := entity.Channel{
			ChannelName: "General Chat",
			ClubID:      1,
		}
		err := channel.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: ChannelName เป็นค่าว่าง
	t.Run("should fail if channel name is missing", func(t *testing.T) {
		channel := entity.Channel{
			ChannelName: "", // ❌ ว่าง
			ClubID:      1,
		}
		err := channel.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("channel name is required"))
	})

	// Case 3: ClubID เป็น 0
	t.Run("should fail if club id is missing", func(t *testing.T) {
		channel := entity.Channel{
			ChannelName: "General Chat",
			ClubID:      0, // ❌
		}
		err := channel.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("club id is required"))
	})
}