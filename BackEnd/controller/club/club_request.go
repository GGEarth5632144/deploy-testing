package club

import (
	"net/http"
	"time"

	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
	"github.com/gin-gonic/gin"
)

// POST /club-request
// User sends a request to create a club
func CreateClubRequest(c *gin.Context) {
	var req struct {
		ClubName    string                     `json:"club_name"`
		Description string                     `json:"description"`
		Logo        string                     `json:"logo"`
		ClubTypeID  uint                       `json:"club_type_id"`
		LeaderID    uint                       `json:"leader_id"`
		AdvisorID   uint                       `json:"advisor_id"`
		Members     []entity.ClubRequestMember `json:"members"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validate Member Count (Must be exactly 5: Leader + 4 members? User prompt says "5 user to send request")
	// Let's assume the payload includes 5 members (including the leader implicitly or explicitly).
	// "Members" list should probably contain the OTHER members, or ALL members.
	// Let's stick to the rule: "must have 5 user to send request".
	if len(req.Members) != 5 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "A new club request must have exactly 5 initial members"})
		return
	}

	db := config.DB()

	// Start Transaction
	tx := db.Begin()

	// 1. Create ClubRegistrationRequest
	clubReq := entity.ClubRegistrationRequest{
		ClubName:    req.ClubName,
		Description: req.Description,
		Logo:        req.Logo,
		ClubTypeID:  req.ClubTypeID,
		LeaderID:    req.LeaderID, // The user submitting the request
		AdvisorID:   req.AdvisorID,
		Status:      "Pending",
	}

	if err := tx.Create(&clubReq).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// 2. Add Members to ClubRequestMember
	for _, m := range req.Members {
		member := entity.ClubRequestMember{
			ClubRegistrationRequestID: clubReq.ID,
			UserID:                    m.UserID,
			Position:                  m.Position,
			Name:                      m.Name,
			StudentCardID:             m.StudentCardID,
		}
		if err := tx.Create(&member).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
	}

	tx.Commit()
	c.JSON(http.StatusCreated, gin.H{"message": "Club request submitted successfully", "data": clubReq})
}

// GET /club-requests
// Staff view all pending requests
func GetClubRequests(c *gin.Context) {
	var requests []entity.ClubRegistrationRequest
	db := config.DB()
	if err := db.Preload("Leader").Preload("ClubType").Preload("Advisor").Preload("Members.User").Where("status = ?", "Pending").Find(&requests).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": requests})
}

// GET /club-request/:id
func GetClubRequestByID(c *gin.Context) {
	id := c.Param("id")
	var req entity.ClubRegistrationRequest
	db := config.DB()
	if err := db.Preload("Leader").Preload("ClubType").First(&req, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Request not found"})
		return
	}

	// Load members
	var members []entity.ClubRequestMember
	db.Preload("User").Where("club_registration_request_id = ?", id).Find(&members)

	c.JSON(http.StatusOK, gin.H{"data": req, "members": members})
}

// PUT /club-request/:id/approve
// Staff approves request -> Create Real Club and Real Members
func ApproveClubRequest(c *gin.Context) {
	id := c.Param("id")
	db := config.DB()

	var req entity.ClubRegistrationRequest
	if err := db.First(&req, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Request not found"})
		return
	}

	if req.Status != "Pending" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Request is not pending"})
		return
	}

	// Load request members to transfer
	var reqMembers []entity.ClubRequestMember
	if err := db.Where("club_registration_request_id = ?", id).Find(&reqMembers).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load request members"})
		return
	}

	tx := db.Begin()

	// 1. Create Real Club
	newClub := entity.Club{
		ClubName:    req.ClubName,
		Description: req.Description,
		Logo:        req.Logo,
		ClubTypeID:  req.ClubTypeID,
		AdvisorID:   req.AdvisorID,
		StatusID:    1, // Active/Approved Status ID
		MemberCount: uint(len(reqMembers)),
		Established: time.Now(),
	}

	if err := tx.Create(&newClub).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create club: " + err.Error()})
		return
	}

	// 2. Create Real Club Members and Update User Roles
	for _, rm := range reqMembers {
		// Fetch User to get Name and StudentID
		var userEntity entity.Users
		if err := tx.First(&userEntity, rm.UserID).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch user for member creation"})
			return
		}

		clubMember := entity.ClubMember{
			ClubID:        newClub.ID,
			UserID:        rm.UserID,
			Position:      rm.Position,
			Name:          rm.Name,
			StudentCardID: rm.StudentCardID,
		}
		if err := tx.Create(&clubMember).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create club member: " + err.Error()})
			return
		}

		// Update User Role Logic
		var user entity.Users
		if err := tx.First(&user, rm.UserID).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch user"})
			return
		}

		// Determine Target Role based on Position
		targetRoleID := uint(4) // Default to ClubMember (ID 4)
		if rm.Position != "Member" {
			targetRoleID = 5 // ClubAdmin (ID 5)
		}

		// Role Logic:
		// 1. If Staff(1) or Admin(3), do NOT change.
		// 2. If ClubAdmin(5), do NOT change (already max).
		// 3. If User(2) -> Upgrade to Target.
		// 4. If ClubMember(4) -> Upgrade to 5 IF Target is 5.
		shouldUpdate := false
		if user.RoleID == 1 || user.RoleID == 3 {
			// Do nothing
		} else if user.RoleID == 5 {
			// Do nothing
		} else if user.RoleID == 2 {
			user.RoleID = targetRoleID
			shouldUpdate = true
		} else if user.RoleID == 4 {
			if targetRoleID == 5 {
				user.RoleID = 5
				shouldUpdate = true
			}
		}

		if shouldUpdate {
			if err := tx.Save(&user).Error; err != nil {
				tx.Rollback()
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user role"})
				return
			}
		}
	}

	// 3. Update Request Status and Link Created Club
	req.Status = "Approved"
	req.CreatedClubID = &newClub.ID
	if err := tx.Save(&req).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update request status"})
		return
	}

	tx.Commit()
	c.JSON(http.StatusOK, gin.H{"message": "Club approved and created successfully", "club": newClub})
}

// PUT /club-request/:id/reject
func RejectClubRequest(c *gin.Context) {
	id := c.Param("id")
	var payload struct {
		Reason string `json:"reason"`
	}
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	db := config.DB()
	var req entity.ClubRegistrationRequest
	if err := db.First(&req, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Request not found"})
		return
	}

	req.Status = "Rejected"
	req.AdminReason = payload.Reason
	if err := db.Save(&req).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Request rejected"})
}

// GET /my-club-requests/:user_id
func GetMyClubRequests(c *gin.Context) {
	userID := c.Param("user_id")
	var requests []entity.ClubRegistrationRequest
	db := config.DB()
	if err := db.Preload("ClubType").Preload("Advisor").Preload("Members.User").Where("leader_id = ?", userID).Find(&requests).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": requests})
}
