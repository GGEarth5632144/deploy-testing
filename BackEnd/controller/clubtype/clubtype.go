package clubtype

import (
	"net/http"

	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
	"github.com/gin-gonic/gin"
)

// GET /clubtypes
func ListClubTypes(c *gin.Context) {
	var clubTypes []entity.ClubType

	db := config.DB()
	if err := db.Find(&clubTypes).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": clubTypes})
}

// GET /clubtype/:id
func GetClubType(c *gin.Context) {
	var clubType entity.ClubType
	id := c.Param("id")

	db := config.DB()
	if err := db.First(&clubType, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "club type not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": clubType})
}

// POST /clubtype
func CreateClubType(c *gin.Context) {
	var clubType entity.ClubType

	if err := c.ShouldBindJSON(&clubType); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	db := config.DB()
	if err := db.Create(&clubType).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Club type created successfully", "data": clubType})
}

// PUT /clubtype/:id
func UpdateClubType(c *gin.Context) {
	var clubType entity.ClubType
	var result entity.ClubType
	id := c.Param("id")

	db := config.DB()

	if err := db.First(&result, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "club type not found"})
		return
	}

	if err := c.ShouldBindJSON(&clubType); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := db.Model(&result).Updates(&clubType).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Club type updated successfully", "data": result})
}

// DELETE /clubtype/:id
func DeleteClubType(c *gin.Context) {
	id := c.Param("id")
	db := config.DB()

	// Check if any clubs use this type
	var count int64
	db.Model(&entity.Club{}).Where("club_type_id = ?", id).Count(&count)
	if count > 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Cannot delete Club Type: It is used by existing clubs"})
		return
	}

	if err := db.Delete(&entity.ClubType{}, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "club type not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Club type deleted successfully"})
}
