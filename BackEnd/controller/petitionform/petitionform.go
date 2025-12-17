package form

import (
	"net/http"

	"github.com/gin-gonic/gin"
	
	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
)

// POST /forms
// สร้างแบบฟอร์มเปล่าใหม่
func CreateForm(c *gin.Context) {
	var form entity.Form
	db := config.DB()

	// 1. Bind JSON Payload
	if err := c.ShouldBindJSON(&form); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format: " + err.Error()})
		return
	}

	// 2. 🚨 VALIDATION CHECK 🚨
	// ใช้ Logic ที่เราสร้างไว้เพื่อเช็คว่าชื่อแบบฟอร์มและ Content ห้ามว่าง
	if validationErr := form.Validate(); validationErr != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": validationErr.Error()}) // ดัก error
		return
	}

	// 3. Save to Database
	if err := db.Create(&form).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create form: " + err.Error()})
		return
	}

	// 4. Response
	c.JSON(http.StatusCreated, gin.H{
		"message": "Form created successfully",
		"data":    form,
	})
}

// GET /forms
// ดึงรายการแบบฟอร์มทั้งหมด
func GetAllForms(c *gin.Context) {
	var forms []entity.Form
	db := config.DB()

	// ดึงข้อมูลทั้งหมด
	if err := db.Find(&forms).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Forms not found: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, forms)
}

// GET /form/:id
// ดึงแบบฟอร์มตาม ID
func GetForm(c *gin.Context) {
	var form entity.Form
	id := c.Param("id")
	db := config.DB()

	if err := db.First(&form, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Form not found"})
		return
	}

	c.JSON(http.StatusOK, form)
}

// PUT /form/:id
// อัปเดตแบบฟอร์ม
func UpdateForm(c *gin.Context) {
	var newPayload entity.Form 
	var currentForm entity.Form 
	id := c.Param("id")
	db := config.DB()

	// 1. ดึงข้อมูลเดิม
	if err := db.First(&currentForm, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Form not found"})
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
	if err := db.Model(&currentForm).Updates(&newPayload).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Update failed: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Form updated successfully", "data": currentForm})
}

// DELETE /form/:id
// ลบแบบฟอร์ม
func DeleteForm(c *gin.Context) {
	id := c.Param("id")
	db := config.DB()
    
    // **💡 Logic ป้องกัน Foreign Key Constraint:**
    // ตรวจสอบว่ามี Petition ใดๆ ใช้ Form นี้อยู่หรือไม่
    var petitionCount int64
    db.Model(&entity.Petition{}).Where("form_id = ?", id).Count(&petitionCount)
    if petitionCount > 0 {
        c.JSON(http.StatusConflict, gin.H{"error": "Cannot delete Form: It is used by existing Petitions"})
        return
    }

	if err := db.Delete(&entity.Form{}, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Form not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Form deleted successfully"})
}