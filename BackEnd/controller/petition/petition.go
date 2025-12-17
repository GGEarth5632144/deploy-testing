package petition

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
)

// === 1. CREATE /petitions (สร้าง Template คำร้อง) ===
func CreatePetition(c *gin.Context) {
	var petition entity.Petition
	db := config.DB()

	// 1. Bind JSON Payload
	if err := c.ShouldBindJSON(&petition); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format: " + err.Error()})
		return
	}

	// 💡 ไม่ต้องตั้งค่า StatusID หรือ UserID แล้ว เพราะเป็น Template กลาง

	// 2. 🚨 VALIDATION CHECK 🚨
	// ตรวจสอบความถูกต้องของข้อมูล (ถ้ามี logic ใน entity.Petition.Validate())
	if validationErr := petition.Validate(); validationErr != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": validationErr.Error()})
		return
	}

	// 3. Save to Database
	if err := db.Create(&petition).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create petition template: " + err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Petition template created successfully",
		"data":    petition,
	})
}

// === 2. READ ALL /petitions (ดึง Template ทั้งหมด) ===
func GetAllPetition(c *gin.Context) {
	var petitions []entity.Petition
	db := config.DB()

	// ดึงข้อมูลทั้งหมด พร้อม Preload เฉพาะสิ่งที่ยังมีใน Entity
	results := db.
		Preload("PetitionType").
		Preload("Form"). // ใช้ Form ตาม Entity Struct
		Find(&petitions)

	if results.Error != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": results.Error.Error()})
		return
	}

	c.JSON(http.StatusOK, petitions)
}

// === 2.1 READ ONE /petition/:id (ดึง Template เดียว) ===
func GetPetition(c *gin.Context) {
	var petition entity.Petition
	id := c.Param("id")
	db := config.DB()

	// ดึงข้อมูลเดียว พร้อม Preload
	if err := db.
		Preload("PetitionType").
		Preload("Form").
		First(&petition, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Petition template not found"})
		return
	}

	c.JSON(http.StatusOK, petition)
}

// === 3. UPDATE /petition/:id (อัปเดต Template) ===
func UpdatePetition(c *gin.Context) {
	var newPayload entity.Petition     // รับค่าใหม่จาก JSON
	var currentPetition entity.Petition // ดึงค่าปัจจุบันจาก DB
	id := c.Param("id")
	db := config.DB()

	// 1. ดึงข้อมูลเดิม
	if err := db.First(&currentPetition, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Petition template not found"})
		return
	}

	// 2. Bind JSON Payload
	if err := c.ShouldBindJSON(&newPayload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format: " + err.Error()})
		return
	}

	// 3. Merge ข้อมูล (เอาเฉพาะฟิลด์ที่มีใน Entity ใหม่)
	currentPetition.Title = newPayload.Title
	currentPetition.Detail = newPayload.Detail
	currentPetition.PetitionTypeID = newPayload.PetitionTypeID
	currentPetition.FormID = newPayload.FormID
	
	// 4. Save to Database
	if err := db.Save(&currentPetition).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Update failed: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Petition template updated successfully", "data": currentPetition})
}

// === 4. DELETE /petition/:id (ลบ Template) ===
func DeletePetition(c *gin.Context) {
	id := c.Param("id")
	db := config.DB()

	// เช็คว่ามีอยู่จริงไหม
	if err := db.First(&entity.Petition{}, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Petition template not found"})
		return
	}

	// ลบจริง (Soft Delete ตาม gorm.Model)
	if err := db.Delete(&entity.Petition{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Delete failed: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Petition template deleted successfully"})
}