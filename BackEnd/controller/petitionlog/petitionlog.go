package petitionlog

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
)

// === POST /petitionlog (บันทึก Log ใหม่) ===
// ใช้เมื่อมีการเปลี่ยนแปลงสถานะ หรือการกระทำสำคัญต่อ Petition
func CreatePetitionLog(c *gin.Context) {
	var log entity.PetitionLog
	db := config.DB()

	// 1. Bind JSON Payload
	if err := c.ShouldBindJSON(&log); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format: " + err.Error()})
		return
	}

	// 💡 ตั้งค่าเริ่มต้น: เวลาที่บันทึก
    
	// 2. 🚨 VALIDATION CHECK 🚨
	// ตรวจสอบความถูกต้องของข้อมูล (เช่น PetitionID, UserID, Action ต้องไม่เป็นค่าว่าง)
	if validationErr := log.Validate(); validationErr != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": validationErr.Error()})
		return
	}

	// 3. Save to Database
	if err := db.Create(&log).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create petition log: " + err.Error()})
		return
	}

	// 4. Response
	c.JSON(http.StatusCreated, gin.H{
		"message": "Petition log recorded successfully",
		"data":    log,
	})
}

// === GET /petitionlogs (ดึง Log ทั้งหมด) ===
func GetAllPetitionLogs(c *gin.Context) {
	var logs []entity.PetitionLog
	db := config.DB()

	// ดึงข้อมูลทั้งหมด พร้อม Preload Entities ที่เกี่ยวข้อง (User, Petition, Status)
	results := db.
		Preload("User").
		Preload("Petition").
		Find(&logs)

	if results.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": results.Error.Error()})
		return
	}

	c.JSON(http.StatusOK, logs)
}

// === GET /petitionlogs/by_petition/:petition_id (ดึง Log ตาม Petition ID) ===
// ฟังก์ชันนี้สำคัญที่สุดสำหรับหน้าแสดงรายละเอียดคำร้อง
func GetLogsByPetitionID(c *gin.Context) {
	petitionID := c.Param("petition_id")
	var logs []entity.PetitionLog
	db := config.DB()

	// ดึง Log ทั้งหมดของ Petition นี้ เรียงตามเวลาล่าสุด
	if err := db.
		Preload("User").
		Where("petition_id = ?", petitionID).
		Order("timestamp desc").
		Find(&logs).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Petition logs not found for this petition"})
		return
	}

	c.JSON(http.StatusOK, logs)
}