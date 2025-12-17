package activity_approval

import (
	"net/http"
	"time"

	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
	"github.com/gin-gonic/gin"
    "gorm.io/gorm"
)

// Helper function to preload common relationships for Approval entity
func preloadApproval(db *gorm.DB) *gorm.DB {
	return db.
		Preload("User").
		Preload("Activity.Club").
		Preload("PetitionAttachment").
		Preload("Status")
}

// --- POST (CREATE) ---
// Input struct สำหรับการสร้าง Approval ใหม่ (อาจถูกใช้โดย Admin/Staff ในบางสถานการณ์)
type CreateApprovalInput struct {
    ApproveAt time.Time `json:"approve_at"`
    Comment   string    `json:"comment"`
    UserID    uint      `json:"user_id" binding:"required"` 
    ActivityID uint     `json:"activity_id" binding:"required"` 
    AttachmentID uint   `json:"attachment_id"` // Optional/Conditional
    StatusID  uint      `json:"status_id" binding:"required"`
}

// POST /activity-approvals
// สร้างคำขออนุมัติกิจกรรมใหม่
func CreateActivityApproval(c *gin.Context) {
    var input CreateApprovalInput
    
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input: " + err.Error()})
        return
    }

    // Map input to entity
    approval := entity.Approval{
        ApproveAt: input.ApproveAt,
        Comment:   input.Comment,
        UserID:    input.UserID,
        ActivityID: input.ActivityID,
        AttachmentID: input.AttachmentID,
        StatusID:  input.StatusID,
    }

    db := config.DB()
    if err := db.Create(&approval).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create approval: " + err.Error()})
        return
    }
    
    // Preload ข้อมูลที่เพิ่งสร้างเพื่อส่งกลับ
    preloadApproval(db).First(&approval, approval.ID)

    c.JSON(http.StatusCreated, gin.H{"data": approval})
}


// --- GET (READ) ---
// ดึงรายการคำขออนุมัติกิจกรรมทั้งหมด
func GetActivityApprovals(c *gin.Context) {
	var approvals []entity.Approval
    
    // Preload ความสัมพันธ์ทั้งหมดที่จำเป็นตาม entity.Approval
	if err := preloadApproval(config.DB()).Find(&approvals).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve approvals: " + err.Error()})
		return
	}
	
	c.JSON(http.StatusOK, gin.H{"data": approvals})
}

// GET /activity-approvals/:id
// ดึงรายละเอียดคำขออนุมัติกิจกรรมด้วย ID
func GetActivityApprovalByID(c *gin.Context) {
	id := c.Param("id")
	var approval entity.Approval

	if err := preloadApproval(config.DB()).First(&approval, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Activity Approval not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": approval})
}


// --- PUT (UPDATE) ---
// Input struct ที่ใช้สำหรับ Bind JSON ในการอัปเดตสถานะ (เฉพาะฟังก์ชันนี้)
type UpdateStatusInput struct {
	StatusID uint   `json:"status_id" binding:"required"` 
    Comment  string `json:"comment"`
    // NOTE: ไม่จำเป็นต้องมี UserID/ActivityID ใน Input นี้ เพราะไม่ควรเปลี่ยนหลัง Approval ถูกสร้าง
}

// PUT /activity-approval/:id/status
// อัปเดตสถานะและคอมเมนต์ (ฟังก์ชันเฉพาะทาง)
func UpdateActivityStatus(c *gin.Context) {
	var approval entity.Approval
	id := c.Param("id")
	var input UpdateStatusInput

	// 1. Bind Input
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request payload: " + err.Error()})
		return
	}

    db := config.DB()
    // 2. ค้นหา Approval
	if err := db.First(&approval, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Activity Approval not found"})
		return
	}
    
    // 3. ตรวจสอบ StatusID ที่รับมา
    var status entity.Status
    if err := db.First(&status, input.StatusID).Error; err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid StatusID: Status not found"})
        return
    }

    // 4. อัปเดต fields
	approval.StatusID = input.StatusID
	approval.Comment = input.Comment
    
    // อัปเดต ApproveAt เมื่อมีการอนุมัติ/ปฏิเสธ (สมมติ StatusID 1 = PENDING)
    if input.StatusID != 1 {
        approval.ApproveAt = time.Now()
    } else {
        approval.ApproveAt = time.Time{} 
    }

    // 5. บันทึก
	if err := db.Save(&approval).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update status: " + err.Error()})
		return
	}
    
    // Preload ข้อมูล Status กลับไป
    preloadApproval(db).First(&approval, id) 

	c.JSON(http.StatusOK, gin.H{"data": approval})
}

// --- DELETE ---
// DELETE /activity-approvals/:id
// ลบคำขออนุมัติกิจกรรมด้วย ID
func DeleteActivityApproval(c *gin.Context) {
	id := c.Param("id")
	db := config.DB()
    
    var approval entity.Approval

    // 1. ตรวจสอบว่ามีข้อมูลอยู่จริงหรือไม่
    if err := db.First(&approval, id).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Activity Approval not found"})
        return
    }

    // 2. ลบข้อมูล
    // ใช้ db.Unscoped().Delete(...) หากต้องการลบแบบถาวร (Hard Delete)
	if err := db.Delete(&approval).Error; err != nil { 
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete approval: " + err.Error()})
		return
	}

    // ส่ง HTTP 200 OK พร้อมข้อความยืนยัน
	c.JSON(http.StatusOK, gin.H{"message": "Activity Approval deleted successfully"})
}