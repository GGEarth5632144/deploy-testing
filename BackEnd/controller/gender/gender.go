package genders

import (
	"net/http"

	"example.com/SUT-CLUB/config"

	"example.com/SUT-CLUB/entity"

	"github.com/gin-gonic/gin"
)


func GetAll(c *gin.Context) {


   db := config.DB()


   var genders []entity.Genders

   db.Find(&genders)


   c.JSON(http.StatusOK, &genders)

}

// ใช้หน่อยจิอยากลอง validation

// POST /genders (สร้างเพศใหม่)
func Create(c *gin.Context) {
    var gender entity.Genders
    db := config.DB()

    // 1. Bind JSON Payload
    if err := c.ShouldBindJSON(&gender); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format"})
        return
    }

    // 2. 🚨 VALIDATION CHECK 🚨
    // ตรวจสอบกฎทางธุรกิจ: ชื่อเพศห้ามว่าง
    if validationErr := gender.Validate(); validationErr != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": validationErr.Error()}) // ส่ง error: "gender is required"
        return
    }

    // 3. Save to Database
    if err := db.Create(&gender).Error; err != nil {
        // ดัก Error เช่น Unique Constraint Violation (ถ้าตั้งชื่อซ้ำ)
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create gender entry"})
        return
    }

    // 4. Response
    c.JSON(http.StatusCreated, gin.H{
        "message": "Gender created successfully",
        "data":    gender,
    })
}
