package clubmember

import (
	"net/http"

	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// GET /clubmembers/:club_id
func ListClubMembers(c *gin.Context) {
	var clubMembers []entity.ClubMember
	clubID := c.Param("club_id")

	db := config.DB()
	// Preload User to get user details
	if err := db.Preload("User").Where("club_id = ?", clubID).Find(&clubMembers).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": clubMembers})
}

// GET /user-clubs/:user_id
func ListUserClubs(c *gin.Context) {
	var clubMembers []entity.ClubMember
	userID := c.Param("user_id")

	db := config.DB()
	// Preload Club and its relations to display in "My Clubs"
	// We need Club.ClubType, and maybe Club.Advisor if we want to show that.
	if err := db.Preload("Club.ClubType").Preload("Club.Advisor").Where("user_id = ?", userID).Find(&clubMembers).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": clubMembers})
}

// Helper to Recalculate User Role
func RecalculateUserRole(userID uint) error {
	db := config.DB()
	var user entity.Users
	if err := db.First(&user, userID).Error; err != nil {
		return err
	}

	// 0. If Staff (1) or Admin (3), do NOT change role automatically
	if user.RoleID == 1 || user.RoleID == 3 {
		return nil
	}

	// 1. Get all club memberships for this user
	var memberships []entity.ClubMember
	if err := db.Where("user_id = ?", userID).Find(&memberships).Error; err != nil {
		return err
	}

	// 2. Check if user is a member of any club
	if len(memberships) == 0 {
		// No clubs -> Revert to User (2)
		if user.RoleID != 2 {
			if err := db.Model(&user).Update("RoleID", 2).Error; err != nil {
				return err
			}
		}
		return nil
	}

	// 3. Check for any leadership position implies ClubAdmin rights
	isClubAdmin := false
	for _, m := range memberships {
		if m.Position != "Member" {
			isClubAdmin = true
			break
		}
	}

	var newRoleID uint
	if isClubAdmin {
		newRoleID = 5 // Clubadmin
	} else {
		newRoleID = 4 // Clubmember
	}

	// 4. Update if changed
	if user.RoleID != newRoleID {
		if err := db.Model(&user).Update("RoleID", newRoleID).Error; err != nil {
			return err
		}
	}

	return nil
}

// Helper to check if user is admin of a specific club (or global admin)
func IsUserClubAdmin(userID uint, clubID uint) (bool, error) {
	db := config.DB()
	var user entity.Users
	if err := db.First(&user, userID).Error; err != nil {
		return false, err
	}

	// 1. Global Admin/Staff
	if user.RoleID == 1 || user.RoleID == 3 {
		return true, nil
	}

	// 2. Club Admin (Position != Member) for THIS club
	var member entity.ClubMember
	if err := db.Where("user_id = ? AND club_id = ?", userID, clubID).First(&member).Error; err != nil {
		return false, nil // Not a member -> Not a club admin
	}

	if member.Position != "Member" {
		return true, nil
	}

	return false, nil
}

// PUT /clubmember/:id
func UpdateClubMember(c *gin.Context) {
	var clubMember entity.ClubMember
	var result entity.ClubMember
	id := c.Param("id")

	db := config.DB()

	// Find the club member record
	if err := db.First(&result, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "club member not found"})
		return
	}

	// Authorization Check
	email, exists := c.Get("email")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var requester entity.Users
	if err := db.Where("email = ?", email).First(&requester).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	authorized, err := IsUserClubAdmin(requester.ID, result.ClubID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if !authorized {
		c.JSON(http.StatusForbidden, gin.H{"error": "You do not have permission to update members of this club"})
		return
	}

	// Bind the input data (expecting position update)
	if err := c.ShouldBindJSON(&clubMember); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Update the specific fields (primarily Position)
	if err := db.Model(&result).Updates(map[string]interface{}{"Position": clubMember.Position}).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Recalculate User Role
	if err := RecalculateUserRole(result.UserID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user role"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Club member updated successfully", "data": result})
}

// POST /join-club
func JoinClub(c *gin.Context) {
	var input struct {
		ClubID        uint   `json:"club_id"`
		UserID        uint   `json:"user_id"`
		StudentCardID string `json:"student_card_id"`
		Name          string `json:"name"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	db := config.DB()
	var user entity.Users

	// Fetch user to check role
	if err := db.Preload("Role").First(&user, input.UserID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	// 1. Restriction: Staff (1) and Admin (3) cannot join
	if user.RoleID == 1 || user.RoleID == 3 {
		c.JSON(http.StatusForbidden, gin.H{"error": "Staff and Admin cannot join clubs"})
		return
	}

	var existingMember entity.ClubMember

	// Check if already a member
	if err := db.Where("club_id = ? AND user_id = ?", input.ClubID, input.UserID).First(&existingMember).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "User is already a member of this club"})
		return
	}

	// Create new member
	newMember := entity.ClubMember{
		ClubID:        input.ClubID,
		UserID:        input.UserID,
		StudentCardID: input.StudentCardID,
		Name:          input.Name, // Save Real Name
		Position:      "Member",   // Default position
	}

	// Transaction to create member AND update user role
	tx := db.Begin()

	if err := tx.Create(&newMember).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Increment Club MemberCount
	if err := tx.Model(&entity.Club{}).Where("id = ?", input.ClubID).UpdateColumn("member_count", gorm.Expr("member_count + ?", 1)).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update club member count"})
		return
	}

	tx.Commit()

	// Recalculate User Role
	// Note: We do this after commit to ensure data is consistent for the check function
	if err := RecalculateUserRole(input.UserID); err != nil {
		// Just log error but don't fail the request since join succeeded
		// In production we might want to retry or handle this better
		// For now, it is fine.
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Joined club successfully", "data": newMember})
}

// GET /is-member/:club_id/:user_id
func GetMembershipStatus(c *gin.Context) {
	clubID := c.Param("club_id")
	userID := c.Param("user_id")

	db := config.DB()
	var member entity.ClubMember

	if err := db.Where("club_id = ? AND user_id = ?", clubID, userID).First(&member).Error; err != nil {
		// Not found means not a member
		c.JSON(http.StatusOK, gin.H{"is_member": false})
		return
	}

	c.JSON(http.StatusOK, gin.H{"is_member": true, "data": member})
}

// DELETE /leave-club/:club_id/:user_id
func LeaveClub(c *gin.Context) {
	clubID := c.Param("club_id")
	userID := c.Param("user_id")

	db := config.DB()
	var member entity.ClubMember

	// Find the member record
	if err := db.Where("club_id = ? AND user_id = ?", clubID, userID).First(&member).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Member not found"})
		return
	}

	tx := db.Begin()

	// 1. Delete the member
	if err := tx.Unscoped().Delete(&member).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to leave club"})
		return
	}

	// 2. Decrement Club MemberCount (Ensure it doesn't go below 0)
	if err := tx.Model(&entity.Club{}).Where("id = ? AND member_count > 0", clubID).UpdateColumn("member_count", gorm.Expr("member_count - ?", 1)).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update club member count"})
		return
	}

	tx.Commit()

	// 3. Recalculate User Role
	if err := RecalculateUserRole(member.UserID); err != nil {
		// Log error
	}

	c.JSON(http.StatusOK, gin.H{"message": "Left club successfully"})
}
