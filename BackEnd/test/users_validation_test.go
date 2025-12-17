package entity_test

import (
	"testing"
	"time"

	"example.com/SUT-CLUB/entity" // ⚠️ อย่าลืมแก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestUserValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องทั้งหมด (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		user := entity.Users{
			Username:  "SutStudent",
			Password:  "SecurePass123",
			Email:     "student@g.sut.ac.th",
			FirstName: "Somchai",
			LastName:  "Jaidee",
			Age:       20,
			BirthDay:  time.Now().AddDate(-20, 0, 0), // เกิดเมื่อ 20 ปีก่อน
		}
		
		err := user.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: Username เป็นค่าว่าง
	t.Run("should fail if username is missing", func(t *testing.T) {
		user := entity.Users{
			Username:  "", // ❌ ว่าง
			Password:  "123456",
			Email:     "test@gmail.com",
			FirstName: "John",
			LastName:  "Doe",
			Age:       20,
			BirthDay:  time.Now().AddDate(-20, 0, 0),
		}
		err := user.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("username is required"))
	})

	// Case 3: Password เป็นค่าว่าง
	t.Run("should fail if password is missing", func(t *testing.T) {
		user := entity.Users{
			Username:  "User1",
			Password:  "", // ❌ ว่าง
			Email:     "test@gmail.com",
			FirstName: "John",
			LastName:  "Doe",
			Age:       20,
			BirthDay:  time.Now().AddDate(-20, 0, 0),
		}
		err := user.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("password is required"))
	})

	// Case 4: Email เป็นค่าว่าง
	t.Run("should fail if email is missing", func(t *testing.T) {
		user := entity.Users{
			Username:  "User1",
			Password:  "1234",
			Email:     "", // ❌ ว่าง
			FirstName: "John",
			LastName:  "Doe",
			Age:       20,
			BirthDay:  time.Now().AddDate(-20, 0, 0),
		}
		err := user.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("email is required"))
	})

	// Case 5: Email ผิดรูปแบบ
	t.Run("should fail if email format is invalid", func(t *testing.T) {
		user := entity.Users{
			Username:  "User1",
			Password:  "1234",
			Email:     "invalid-email", // ❌ ไม่มี @ หรือ domain
			FirstName: "John",
			LastName:  "Doe",
			Age:       20,
			BirthDay:  time.Now().AddDate(-20, 0, 0),
		}
		err := user.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("email is invalid"))
	})

	// Case 6: FirstName เป็นค่าว่าง
	t.Run("should fail if firstname is missing", func(t *testing.T) {
		user := entity.Users{
			Username:  "User1",
			Password:  "1234",
			Email:     "test@gmail.com",
			FirstName: "", // ❌ ว่าง
			LastName:  "Doe",
			Age:       20,
			BirthDay:  time.Now().AddDate(-20, 0, 0),
		}
		err := user.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("firstname is required"))
	})

	// Case 7: LastName เป็นค่าว่าง
	t.Run("should fail if lastname is missing", func(t *testing.T) {
		user := entity.Users{
			Username:  "User1",
			Password:  "1234",
			Email:     "test@gmail.com",
			FirstName: "John",
			LastName:  "", // ❌ ว่าง
			Age:       20,
			BirthDay:  time.Now().AddDate(-20, 0, 0),
		}
		err := user.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("lastname is required"))
	})

	// Case 8: อายุไม่ถูกต้อง (<= 0 หรือ > 120)
	t.Run("should fail if age is invalid", func(t *testing.T) {
		// Sub-case 8.1: อายุ 0
		u1 := entity.Users{
			Username:  "User1", Password: "123", Email: "test@g.com", FirstName: "A", LastName: "B",
			Age:      0, // ❌
			BirthDay: time.Now().AddDate(-20, 0, 0),
		}
		err1 := u1.Validate()
		g.Expect(err1).ToNot(BeNil())
		g.Expect(err1.Error()).To(Equal("age must be valid"))

		// Sub-case 8.2: อายุเกิน 120
		u2 := entity.Users{
			Username:  "User1", Password: "123", Email: "test@g.com", FirstName: "A", LastName: "B",
			Age:      121, // ❌
			BirthDay: time.Now().AddDate(-121, 0, 0),
		}
		err2 := u2.Validate()
		g.Expect(err2).ToNot(BeNil())
		g.Expect(err2.Error()).To(Equal("age must be valid"))
	})

	// Case 9: วันเกิดเป็นอนาคต
	t.Run("should fail if birthday is in the future", func(t *testing.T) {
		user := entity.Users{
			Username:  "User1",
			Password:  "1234",
			Email:     "test@gmail.com",
			FirstName: "John",
			LastName:  "Doe",
			Age:       20,
			BirthDay:  time.Now().Add(24 * time.Hour), // ❌ วันพรุ่งนี้
		}
		err := user.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("birthday cannot be in the future"))
	})
}