package activitylog

import (
	"net/http"
	"time"

	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
	"github.com/gin-gonic/gin"
)

// Helper function to record an activity
func RecordActivity(userID uint, action string, description string, clubID *uint) error {
	db := config.DB()
	activity := entity.ActivityLog{
		UserID:      userID,
		Action:      action,
		Description: description,
		ClubID:      clubID,
		Timestamp:   time.Now(),
	}
	return db.Create(&activity).Error
}

// GET /activities
func GetRecentActivities(c *gin.Context) {
	var activities []entity.ActivityLog
	db := config.DB()

	// Get all activities sorted by timestamp desc, preload User and Club
	if err := db.Order("timestamp desc").Preload("User").Preload("Club").Find(&activities).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": activities})
}
