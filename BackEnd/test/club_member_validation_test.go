package entity_test

import (
	"testing"

	"example.com/SUT-CLUB/entity"
	. "github.com/onsi/gomega"
)

func TestClubMemberValidate(t *testing.T) {
	g := NewGomegaWithT(t)

	t.Run("valid club member", func(t *testing.T) {
		cm := entity.ClubMember{
			ClubID: 1,
			UserID: 1,
		}
		err := cm.Validate()
		g.Expect(err).To(BeNil())
	})

	t.Run("invalid club member - missing club id", func(t *testing.T) {
		cm := entity.ClubMember{
			ClubID: 0,
			UserID: 1,
		}
		err := cm.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("club id is required"))
	})

	t.Run("invalid club member - missing user id", func(t *testing.T) {
		cm := entity.ClubMember{
			ClubID: 1,
			UserID: 0,
		}
		err := cm.Validate()
		g.Expect(err).ToNot(BeNil())
		g.Expect(err.Error()).To(Equal("user id is required"))
	})
}
