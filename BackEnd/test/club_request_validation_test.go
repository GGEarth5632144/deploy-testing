package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity"
	"github.com/asaskevich/govalidator"
	. "github.com/onsi/gomega"
)

func TestClubRegistrationRequestValidation(t *testing.T) {
	g := NewGomegaWithT(t)

	t.Run("check club name cannot be null", func(t *testing.T) {
		req := entity.ClubRegistrationRequest{
			ClubName:    "",
			Description: "Valid Description",
			ClubTypeID:  1,
			LeaderID:    1,
		}
		ok, err := govalidator.ValidateStruct(req)
		g.Expect(ok).NotTo(BeTrue())
		g.Expect(err).NotTo(BeNil())
		g.Expect(err.Error()).To(Equal("club name is required"))
	})

	t.Run("check valid request", func(t *testing.T) {
		req := entity.ClubRegistrationRequest{
			ClubName:    "Music Club",
			Description: "Music for soul",
			ClubTypeID:  1,
			LeaderID:    1,
		}
		ok, err := govalidator.ValidateStruct(req)
		g.Expect(ok).To(BeTrue())
		g.Expect(err).To(BeNil())
	})
}
