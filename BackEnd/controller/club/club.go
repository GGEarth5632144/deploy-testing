package club

import (
	"net/http"
	"time"

	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/controller/activitylog"
	"example.com/SUT-CLUB/controller/clubmember"
	"example.com/SUT-CLUB/entity"
	"github.com/gin-gonic/gin"
)

// POST /club
// POST /club
// CreateClubInput defines the input structure for creating a club
// CreateClubInput defines the input structure for creating a club
type CreateClubInput struct {
	entity.Club
	InitialMembers []struct {
		UserID        uint   `json:"user_id"`
		Name          string `json:"name"`
		StudentCardID string `json:"student_card_id"`
	} `json:"initial_members"`
}

// POST /club
func CreateClub(c *gin.Context) {
	var input CreateClubInput

	// bind เข้าตัวแปร input
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validate Minimum Members (5)
	if len(input.InitialMembers) < 5 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "At least 5 initial members are required."})
		return
	}

	club := input.Club
	if club.Established.IsZero() {
		club.Established = time.Now()
	}
	club.MemberCount = uint(len(input.InitialMembers)) // Initialize with count

	db := config.DB()
	tx := db.Begin()

	// 1. Create Club
	if err := tx.Create(&club).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 2. Create Initial Members
	for _, m := range input.InitialMembers {
		member := entity.ClubMember{
			UserID:        m.UserID,
			ClubID:        club.ID,
			Position:      "Member",
			Name:          m.Name,
			StudentCardID: m.StudentCardID,
		}
		if err := tx.Create(&member).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to add initial members: " + err.Error()})
			return
		}
	}

	// 3. Create General Chat Channel
	generalChannel := entity.Channel{
		ChannelName: "General-Chat",
		ClubID:      club.ID,
	}
	if err := tx.Create(&generalChannel).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to create general chat channel: " + err.Error()})
		return
	}

	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to commit transaction"})
		return
	}

	// Recalculate User Roles for all initial members
	for _, m := range input.InitialMembers {
		_ = clubmember.RecalculateUserRole(m.UserID)
	}

	// Log Activity
	if email, exists := c.Get("email"); exists {
		var user entity.Users
		if err := db.Where("email = ?", email).First(&user).Error; err == nil {
			activitylog.RecordActivity(user.ID, "Create Club", "Created club "+club.ClubName, &club.ID)
		}
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Club created successfully", "data": club})
}

// GET /club/:id
func GetClub(c *gin.Context) {
	var club entity.Club
	id := c.Param("id")

	db := config.DB()
	if err := db.Preload("Status").Preload("ClubType").Preload("Advisor").First(&club, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "club not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": club})
}

// GET /clubs
func ListClubs(c *gin.Context) {
	var clubs []entity.Club

	db := config.DB()
	if err := db.Preload("Status").Preload("ClubType").Preload("Advisor").Find(&clubs).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": clubs})
}

// PUT /club/:id
func UpdateClub(c *gin.Context) {
	var club entity.Club
	var result entity.Club
	id := c.Param("id")

	db := config.DB()

	// ค้นหา club ด้วย id
	if err := db.First(&result, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "club not found"})
		return
	}

	// bind ข้อมูลที่ส่งมา
	if err := c.ShouldBindJSON(&club); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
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

	authorized, err := clubmember.IsUserClubAdmin(requester.ID, result.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if !authorized {
		c.JSON(http.StatusForbidden, gin.H{"error": "You do not have permission to update this club"})
		return
	}

	// อัปเดตข้อมูล
	if err := db.Model(&result).Updates(&club).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Log Activity
	if email, exists := c.Get("email"); exists {
		var user entity.Users
		if err := db.Where("email = ?", email).First(&user).Error; err == nil {
			// Using result.ClubName because club.ClubName might be empty if not updating name,
			// but for update description usually name is constant or we want to log the club being updated.
			// Let's use result.ClubName (the original name) or new name if provided.
			targetName := result.ClubName
			if club.ClubName != "" {
				targetName = club.ClubName
			}
			activitylog.RecordActivity(user.ID, "Update Club", "Updated club "+targetName, &result.ID)
		}
	}

	c.JSON(http.StatusOK, gin.H{"message": "Club updated successfully", "data": result})
}

// DELETE /club/:id
func DeleteClub(c *gin.Context) {
	id := c.Param("id")
	db := config.DB()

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

	// Retrieve Club to check ID and existence
	var club entity.Club
	if err := db.First(&club, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "club not found"})
		return
	}

	authorized, err := clubmember.IsUserClubAdmin(requester.ID, club.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if !authorized {
		c.JSON(http.StatusForbidden, gin.H{"error": "You do not have permission to delete this club"})
		return
	}

	if err := db.Delete(&entity.Club{}, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "club not found"})
		return
	}

	// Log Activity (Retrieve user first? No, context has it)
	// We need to know club name for log, but we just deleted it.
	// Ideally we should have fetched it before delete or just log ID.
	// But let's log "Deleted club ID [id]". Or better, we can fetch it before delete if we want name.
	// Since the previous implementation didn't fetch full club for Delete, I will just log ID to save perf,
	// or fetch simply. Let's fetch name for better UX.

	// Actually, DeleteClub only gets ID. I should fetch it first if I want the name.
	// But strict Delete usually returns error if not found.
	// Let's just log "Deleted Club"

	if email, exists := c.Get("email"); exists {
		var user entity.Users
		if err := db.Where("email = ?", email).First(&user).Error; err == nil {
			activitylog.RecordActivity(user.ID, "Delete Club", "Deleted club ID "+id, nil)
		}
	}

	c.JSON(http.StatusOK, gin.H{"message": "Club deleted successfully"})
}
