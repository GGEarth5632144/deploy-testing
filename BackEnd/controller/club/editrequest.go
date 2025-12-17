package club

import (
	"net/http"
	"time"

	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
	"github.com/gin-gonic/gin"
)

// POST /club-edits
func CreateEditRequest(c *gin.Context) {
	var request entity.ClubEditRequest
	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validate ClubID
	var club entity.Club
	if err := config.DB().First(&club, request.ClubID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Club not found"})
		return
	}

	request.Status = "Pending"
	request.RequestDate = time.Now().Format("2006-01-02 15:04:05")

	if err := config.DB().Create(&request).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": request})
}

// GET /club-edits?status=Pending
func ListEditRequests(c *gin.Context) {
	var requests []entity.ClubEditRequest
	status := c.Query("status")

	query := config.DB().Preload("Club").Preload("Club.ClubType").Preload("Club.Advisor")

	if status != "" {
		query = query.Where("status = ?", status)
	}

	clubID := c.Query("club_id")
	if clubID != "" {
		query = query.Where("club_id = ?", clubID)
	}

	if err := query.Find(&requests).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": requests})
}

// PUT /club-edits/:id/approve
func ApproveEditRequest(c *gin.Context) {
	id := c.Param("id")
	var request entity.ClubEditRequest

	if err := config.DB().First(&request, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Request not found"})
		return
	}

	if request.Status != "Pending" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Request is not pending"})
		return
	}

	// Fetch the Club
	var club entity.Club
	if err := config.DB().First(&club, request.ClubID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Club not found"})
		return
	}

	// Apply Changes
	if request.ClubName != "" {
		club.ClubName = request.ClubName
	}
	if request.Description != "" {
		club.Description = request.Description
	}
	if request.AdvisorID != nil && *request.AdvisorID != 0 {
		club.AdvisorID = *request.AdvisorID
	}
	if request.Logo != "" {
		club.Logo = request.Logo
	}

	// Save Club
	tx := config.DB().Begin()

	if err := tx.Save(&club).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update club"})
		return
	}

	// Update Request Status
	request.Status = "Approved"
	if err := tx.Save(&request).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update request status"})
		return
	}

	tx.Commit()
	c.JSON(http.StatusOK, gin.H{"data": club})
}

// PUT /club-edits/:id/reject
func RejectEditRequest(c *gin.Context) {
	id := c.Param("id")
	var body struct {
		Reason string `json:"reason"`
	}

	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Reason is required"})
		return
	}

	var request entity.ClubEditRequest
	if err := config.DB().First(&request, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Request not found"})
		return
	}

	request.Status = "Rejected"
	request.AdminReason = body.Reason

	if err := config.DB().Save(&request).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": request})
}
