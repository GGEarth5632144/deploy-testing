package entity

import (
	"errors"

	"github.com/asaskevich/govalidator"
)

func (r *ClubRegistrationRequest) Validate() error {
	if govalidator.IsNull(r.ClubName) {
		return errors.New("club name is required")
	}
	if govalidator.IsNull(r.Description) {
		return errors.New("description is required")
	}
	if r.ClubTypeID == 0 {
		return errors.New("club type is required")
	}
	if r.LeaderID == 0 {
		return errors.New("leader is required")
	}
	return nil
}

func (rm *ClubRequestMember) Validate() error {
	if rm.UserID == 0 {
		return errors.New("user id is required")
	}
	if govalidator.IsNull(rm.Position) {
		return errors.New("position is required")
	}
	return nil
}
