package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestAttendenceValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		attendence := entity.Attendence{
			CheckedIn:  "2023-11-27 09:00:00", // สมมติเป็น String ตามที่เพื่อนเขียน
			UserID:     1,
			ActivityID: 10,
			StatusID:   1,
		}
		err := attendence.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: CheckedIn เป็นค่าว่าง
	t.Run("should fail if check-in time is missing", func(t *testing.T) {
		attendence := entity.Attendence{
			CheckedIn:  "", // ❌ ว่าง
			UserID:     1,
			ActivityID: 10,
			StatusID:   1,
		}
		err := attendence.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("check-in time is required"))
	})

	// Case 3: UserID เป็น 0
	t.Run("should fail if user id is missing", func(t *testing.T) {
		attendence := entity.Attendence{
			CheckedIn:  "09:00",
			UserID:     0, // ❌
			ActivityID: 10,
			StatusID:   1,
		}
		err := attendence.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("user id is required"))
	})

	// Case 4: ActivityID เป็น 0
	t.Run("should fail if activity id is missing", func(t *testing.T) {
		attendence := entity.Attendence{
			CheckedIn:  "09:00",
			UserID:     1,
			ActivityID: 0, // ❌
			StatusID:   1,
		}
		err := attendence.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("activity id is required"))
	})

	// Case 5: StatusID เป็น 0
	t.Run("should fail if status id is missing", func(t *testing.T) {
		attendence := entity.Attendence{
			CheckedIn:  "09:00",
			UserID:     1,
			ActivityID: 10,
			StatusID:   0, // ❌
		}
		err := attendence.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("status id is required"))
	})
}