package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity" // ⚠️ แก้ชื่อ Module ให้ตรงกับ go.mod ของคุณ
	. "github.com/onsi/gomega"
)

func TestEvaluationValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	// Case 1: ข้อมูลถูกต้องครบถ้วน (Happy Path)
	t.Run("should pass when all data is correct", func(t *testing.T) {
		eval := entity.Evaluation{
			Rating:                 5,
			ContentRating:          4,
			OrgRating:              5,
			EngageRating:           3,
			Comment:                "Great event!",
			UserID:                 1,
			ActivityID:             10,
			ActivityRegistrationID: 5,
			AttendenceID:           8,
		}
		err := eval.Validate()
		g.Expect(err).To(BeNil())
	})

	// Case 2: เช็ค Rating (Overall)
	t.Run("should fail if overall rating is out of range", func(t *testing.T) {
		// 2.1 คะแนน 0 (ต่ำกว่า 1)
		eval1 := entity.Evaluation{Rating: 0, ContentRating: 5, OrgRating: 5, EngageRating: 5, Comment: "Bad", UserID: 1, ActivityID: 1, ActivityRegistrationID: 1, AttendenceID: 1}
		err1 := eval1.Validate()
		g.Expect(err1).ToNot(BeNil())
		g.Expect(err1.Error()).To(Equal("overall rating must be between 1 and 5"))

		// 2.2 คะแนน 6 (เกิน 5)
		eval2 := entity.Evaluation{Rating: 6, ContentRating: 5, OrgRating: 5, EngageRating: 5, Comment: "Good", UserID: 1, ActivityID: 1, ActivityRegistrationID: 1, AttendenceID: 1}
		err2 := eval2.Validate()
		g.Expect(err2).ToNot(BeNil())
		g.Expect(err2.Error()).To(Equal("overall rating must be between 1 and 5"))
	})

	// Case 3: เช็ค ContentRating
	t.Run("should fail if content rating is out of range", func(t *testing.T) {
		eval := entity.Evaluation{Rating: 5, ContentRating: 0, OrgRating: 5, EngageRating: 5, Comment: "Content bad", UserID: 1, ActivityID: 1, ActivityRegistrationID: 1, AttendenceID: 1}
		err := eval.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("content rating must be between 1 and 5"))
	})

	// Case 4: เช็ค OrgRating
	t.Run("should fail if organization rating is out of range", func(t *testing.T) {
		eval := entity.Evaluation{Rating: 5, ContentRating: 5, OrgRating: 6, EngageRating: 5, Comment: "Org bad", UserID: 1, ActivityID: 1, ActivityRegistrationID: 1, AttendenceID: 1}
		err := eval.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("organization rating must be between 1 and 5"))
	})

	// Case 5: เช็ค EngageRating
	t.Run("should fail if engagement rating is out of range", func(t *testing.T) {
		eval := entity.Evaluation{Rating: 5, ContentRating: 5, OrgRating: 5, EngageRating: 6, Comment: "Engage bad", UserID: 1, ActivityID: 1, ActivityRegistrationID: 1, AttendenceID: 1}
		err := eval.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("engagement rating must be between 1 and 5"))
	})

	// Case 6: Comment เป็นค่าว่าง
	t.Run("should fail if comment is missing", func(t *testing.T) {
		eval := entity.Evaluation{Rating: 5, ContentRating: 5, OrgRating: 5, EngageRating: 5, Comment: "", UserID: 1, ActivityID: 1, ActivityRegistrationID: 1, AttendenceID: 1}
		err := eval.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("comment is required"))
	})

	// Case 7: เช็คความสัมพันธ์ (IDs)
	t.Run("should fail if related IDs are missing", func(t *testing.T) {
		// 7.1 UserID
		eval1 := entity.Evaluation{Rating: 5, ContentRating: 5, OrgRating: 5, EngageRating: 5, Comment: "OK", UserID: 0, ActivityID: 1, ActivityRegistrationID: 1, AttendenceID: 1}
		g.Expect(eval1.Validate().Error()).To(Equal("user id is required"))

		// 7.2 ActivityID
		eval2 := entity.Evaluation{Rating: 5, ContentRating: 5, OrgRating: 5, EngageRating: 5, Comment: "OK", UserID: 1, ActivityID: 0, ActivityRegistrationID: 1, AttendenceID: 1}
		g.Expect(eval2.Validate().Error()).To(Equal("activity id is required"))

		// 7.3 ActivityRegistrationID
		eval3 := entity.Evaluation{Rating: 5, ContentRating: 5, OrgRating: 5, EngageRating: 5, Comment: "OK", UserID: 1, ActivityID: 1, ActivityRegistrationID: 0, AttendenceID: 1}
		g.Expect(eval3.Validate().Error()).To(Equal("activity registration id is required"))

		// 7.4 AttendenceID
		eval4 := entity.Evaluation{Rating: 5, ContentRating: 5, OrgRating: 5, EngageRating: 5, Comment: "OK", UserID: 1, ActivityID: 1, ActivityRegistrationID: 1, AttendenceID: 0}
		g.Expect(eval4.Validate().Error()).To(Equal("attendance id is required"))
	})
}