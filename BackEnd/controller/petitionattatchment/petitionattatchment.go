package petitionattatchment

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"

	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
)

func CreatePetitionSubmission(c *gin.Context) {
	var payload entity.PetitionAttachment
	db := config.DB()

	// 1. Bind JSON
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 2. Set Default Values
	payload.SubmittedAt = time.Now() // เวลาปัจจุบัน
	payload.StatusID = 1             // 1 = Pending (รออนุมัติ) 
    payload.ApprovalID = nil         // ยังไม่มีคนอนุมัติ

	// 3. Save to DB
	if err := db.Create(&payload).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to submit petition: " + err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Petition submitted successfully",
		"data":    payload,
	})
}