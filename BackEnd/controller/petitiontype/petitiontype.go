package petitiontype

import (
	"net/http"

	"github.com/gin-gonic/gin"
	
	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
)

// POST /petitiontypes
// สร้างประเภทคำร้องใหม่
func CreatePetitionType(c *gin.Context) {
	var petitionType entity.PetitionType
	db := config.DB()

	// 1. Bind JSON Payload
	if err := c.ShouldBindJSON(&petitionType); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format: " + err.Error()})
		return
	}

	// 2. 🚨 VALIDATION CHECK 🚨
	// ใช้ Logic ที่เราสร้างไว้เพื่อเช็คว่าชื่อห้ามว่าง
	if validationErr := petitionType.Validate(); validationErr != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": validationErr.Error()}) // ดัก error: "petition type name is required"
		return
	}

	// 3. Save to Database
	if err := db.Create(&petitionType).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create petition type: " + err.Error()})
		return
	}

	// 4. Response
	c.JSON(http.StatusCreated, gin.H{
		"message": "Petition type created successfully",
		"data":    petitionType,
	})
}

// GET /petitiontypes
// ดึงรายการประเภทคำร้องทั้งหมด
func GetAllPetitionTypes(c *gin.Context) {
	var petitionTypes []entity.PetitionType
	db := config.DB()

	// ดึงข้อมูลทั้งหมด
	if err := db.Find(&petitionTypes).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Petition types not found: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, petitionTypes)
}

// GET /petitiontype/:id
// ดึงประเภทคำร้องตาม ID
func GetPetitionType(c *gin.Context) {
	var petitionType entity.PetitionType
	id := c.Param("id")
	db := config.DB()

	if err := db.First(&petitionType, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Petition type not found"})
		return
	}

	c.JSON(http.StatusOK, petitionType)
}

// PUT /petitiontype/:id
// อัปเดตประเภทคำร้อง
func UpdatePetitionType(c *gin.Context) {
	var newPayload entity.PetitionType // ใช้สำหรับรับค่าใหม่จาก JSON
	var currentType entity.PetitionType // ใช้สำหรับดึงค่าปัจจุบันจาก DB
	id := c.Param("id")
	db := config.DB()

	// 1. ดึงข้อมูลเดิม
	if err := db.First(&currentType, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Petition type not found"})
		return
	}

	// 2. Bind JSON Payload
	if err := c.ShouldBindJSON(&newPayload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format: " + err.Error()})
		return
	}
    
	// 3. 🚨 VALIDATION CHECK 🚨
	// ตรวจสอบข้อมูลใหม่ (newPayload) ก่อนบันทึก
	if validationErr := newPayload.Validate(); validationErr != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": validationErr.Error()})
		return
	}
    
	// 4. Update and Save to Database
	// ใช้ Model(&currentType) เพื่ออัปเดตข้อมูลเดิมด้วยข้อมูลใหม่ (newPayload)
	if err := db.Model(&currentType).Updates(&newPayload).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Update failed: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Petition type updated successfully", "data": currentType})
}

// DELETE /petitiontype/:id
// ลบประเภทคำร้อง
func DeletePetitionType(c *gin.Context) {
	id := c.Param("id")
	db := config.DB()
    
    // **💡 Logic ป้องกัน Foreign Key Constraint:**
    // เราควรจะเช็คก่อนว่ามี Petition หรือ Form ใดๆ ใช้ PetitionType นี้อยู่หรือไม่
    
    // 1. ตรวจสอบว่ามี Petition ใช้ PetitionType นี้อยู่หรือไม่
    var petitionCount int64
    db.Model(&entity.Petition{}).Where("petition_type_id = ?", id).Count(&petitionCount)
    if petitionCount > 0 {
        c.JSON(http.StatusConflict, gin.H{"error": "Cannot delete Petition Type: It is used by existing Petitions"})
        return
    }

	if err := db.Delete(&entity.PetitionType{}, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Petition type not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Petition type deleted successfully"})
}