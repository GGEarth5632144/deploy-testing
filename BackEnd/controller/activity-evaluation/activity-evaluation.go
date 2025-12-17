package evaluations

import (
	"net/http"

	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
	"github.com/gin-gonic/gin"
)

// POST /evaluation
func CreateEvaluation(c *gin.Context) {
	var evaluation entity.Evaluation

	// Bind JSON Payload
	if err := c.ShouldBindJSON(&evaluation); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	db := config.DB()
	// Save to Database
	if err := db.Create(&evaluation).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Evaluation created successfully", "data": evaluation})
}

// GET /evaluation/:id
func GetEvaluation(c *gin.Context) {
	id := c.Param("id")
	var evaluation entity.Evaluation

	db := config.DB()
	// Find evaluation by ID and preload related entities if needed
	if err := db.Preload("User").Preload("Activity").First(&evaluation, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Evaluation not found"})
		return
	}

	c.JSON(http.StatusOK, evaluation)
}

// GET /evaluations/activity/:activity_id
func ListEvaluationsByActivity(c *gin.Context) {
	activityID := c.Param("activity_id")
	var evaluations []entity.Evaluation

	db := config.DB()
	// Find all evaluations for a specific activity
	if err := db.Preload("User").Where("activity_id = ?", activityID).Find(&evaluations).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, evaluations)
}

// PUT /evaluation/:id
func UpdateEvaluation(c *gin.Context) {
	id := c.Param("id")
	var evaluation entity.Evaluation

	db := config.DB()
	// Check if evaluation exists
	if err := db.First(&evaluation, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Evaluation not found"})
		return
	}

	// Bind new data
	var newEvaluation entity.Evaluation
	if err := c.ShouldBindJSON(&newEvaluation); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Update fields
	if err := db.Model(&evaluation).Updates(newEvaluation).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Evaluation updated successfully", "data": evaluation})
}

// DELETE /evaluation/:id
func DeleteEvaluation(c *gin.Context) {
	id := c.Param("id")
	db := config.DB()

	if err := db.Delete(&entity.Evaluation{}, id).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Evaluation deleted successfully"})
}
