package status

import (
	"net/http"
	"github.com/gin-gonic/gin"
	
	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
)

// POST /statuses
// สร้างสถานะใหม่ (เช่น Pending, Approved)
func CreateStatus(c *gin.Context) {
	var status entity.Status
	db := config.DB()

	// 1. Bind JSON Payload
	if err := c.ShouldBindJSON(&status); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format: " + err.Error()})
		return
	}

	// 2. 🚨 VALIDATION CHECK 🚨
	// ตรวจสอบกฎทางธุรกิจ: ชื่อสถานะห้ามว่าง
	if validationErr := status.Validate(); validationErr != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": validationErr.Error()}) // ดัก error: "status name is required"
		return
	}

	// 3. Save to Database
	if err := db.Create(&status).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create status: " + err.Error()})
		return
	}

	// 4. Response
	c.JSON(http.StatusCreated, gin.H{
		"message": "Status created successfully",
		"data":    status,
	})
}

// GET /statuses
// ดึงรายการสถานะทั้งหมด
func GetAllStatuses(c *gin.Context) {
	var statuses []entity.Status
	db := config.DB()

	if err := db.Find(&statuses).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Statuses not found: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, statuses)
}

// GET /status/:id
// ดึงสถานะตาม ID
func GetStatus(c *gin.Context) {
	var status entity.Status
	id := c.Param("id")
	db := config.DB()

	if err := db.First(&status, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Status not found"})
		return
	}

	c.JSON(http.StatusOK, status)
}

// PUT /status/:id
// อัปเดตสถานะ
func UpdateStatus(c *gin.Context) {
	var newPayload entity.Status
	var currentStatus entity.Status
	id := c.Param("id")
	db := config.DB()

	// 1. ดึงข้อมูลเดิม
	if err := db.First(&currentStatus, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Status not found"})
		return
	}

	// 2. Bind JSON Payload
	if err := c.ShouldBindJSON(&newPayload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format: " + err.Error()})
		return
	}
    
	// 3. 🚨 VALIDATION CHECK 🚨
	if validationErr := newPayload.Validate(); validationErr != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": validationErr.Error()})
		return
	}
    
	// 4. Update and Save to Database
	if err := db.Model(&currentStatus).Updates(&newPayload).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Update failed: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Status updated successfully", "data": currentStatus})
}

// DELETE /status/:id
// ลบสถานะ (ต้องป้องกันไม่ให้ลบสถานะที่กำลังถูกใช้งาน)
func DeleteStatus(c *gin.Context) {
	id := c.Param("id")
	db := config.DB()
    
    // 💡 Logic ป้องกัน Foreign Key Constraint:
    // 1. ตรวจสอบว่ามี Petition ใช้สถานะนี้หรือไม่
    var petitionCount int64
    db.Model(&entity.Petition{}).Where("status_id = ?", id).Count(&petitionCount)
    if petitionCount > 0 {
        c.JSON(http.StatusConflict, gin.H{"error": "Cannot delete Status: Used by existing Petitions"})
        return
    }

    // 2. ตรวจสอบว่ามี Club ใช้สถานะนี้หรือไม่ (เช่น สถานะชมรม: Active/Inactive)
    var clubCount int64
    db.Model(&entity.Club{}).Where("status_id = ?", id).Count(&clubCount)
    if clubCount > 0 {
        c.JSON(http.StatusConflict, gin.H{"error": "Cannot delete Status: Used by existing Clubs"})
        return
    }

	if err := db.Delete(&entity.Status{}, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Status not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Status deleted successfully"})
}