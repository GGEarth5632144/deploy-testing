package entity_test

import (
	"testing"
	"time"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestActivityRegistrationValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// เวลาพื้นฐานสำหรับ Happy Path
	registerTime := time.Now().Add(-10 * time.Minute)
	cancelTime := time.Now().Add(10 * time.Minute)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path - ยังไม่ยกเลิก)
	t.Run("should pass when all data is correct and active", func(t *testing.T) {
		reg := entity.ActivityRegistration{
			UserID:       1,
			ActivityID:   10,
			StatusID:     1,
			RegisterAt:   registerTime,
			IsActive:     true,
		}
		err := reg.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: Logic ถูกต้อง (มีการยกเลิก แต่ Cancel อยู่หลัง Register)
	t.Run("should pass if cancel time is after register time", func(t *testing.T) {
		reg := entity.ActivityRegistration{
			UserID:       1,
			ActivityID:   10,
			StatusID:     1,
			RegisterAt:   registerTime,
			CancelAt:     cancelTime, // ✅ Cancel (10 นาทีต่อมา)
		}
		err := reg.Validate()
		g.Expect(err).To(BeNil())
	})
// --- Error Cases ---

	// Case 3: UserID เป็น 0
	t.Run("should fail if user id is missing", func(t *testing.T) {
		reg := entity.ActivityRegistration{UserID: 0, ActivityID: 10, StatusID: 1, RegisterAt: registerTime}
		err := reg.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("user id is required"))
	})

	// Case 4: ActivityID เป็น 0
	t.Run("should fail if activity id is missing", func(t *testing.T) {
		reg := entity.ActivityRegistration{UserID: 1, ActivityID: 0, StatusID: 1, RegisterAt: registerTime}
		err := reg.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("activity id is required"))
	})

	// Case 5: StatusID เป็น 0
	t.Run("should fail if status id is missing", func(t *testing.T) {
		reg := entity.ActivityRegistration{UserID: 1, ActivityID: 10, StatusID: 0, RegisterAt: registerTime}
		err := reg.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("status id is required"))
	})

	// Case 6: RegisterAt ไม่ได้ระบุ (Zero Time)
	t.Run("should fail if register time is missing", func(t *testing.T) {
		reg := entity.ActivityRegistration{UserID: 1, ActivityID: 10, StatusID: 1, RegisterAt: time.Time{}}
		err := reg.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("register time is required"))
	})

	// Case 7: Logic Fail (CancelAt ก่อน RegisterAt)
	t.Run("should fail if cancel time is before register time", func(t *testing.T) {
		reg := entity.ActivityRegistration{
			UserID:       1,
			ActivityID:   10,
			StatusID:     1,
			RegisterAt:   time.Now(), // ลงทะเบียนตอนนี้
			CancelAt:     time.Now().Add(-1 * time.Minute), // ❌ ยกเลิกเมื่อ 1 นาทีก่อน
		}
		err := reg.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("cancel time must be after register time"))
	})
}