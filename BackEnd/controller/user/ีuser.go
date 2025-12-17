package users

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"example.com/SUT-CLUB/config"

	"example.com/SUT-CLUB/entity"

	"fmt"
)


func GetAll(c *gin.Context) {


   var users []entity.Users


   db := config.DB()

   results := db.Preload("Gender").Preload("Role").Find(&users)

   if results.Error != nil {

       c.JSON(http.StatusNotFound, gin.H{"error": results.Error.Error()})

       return

   }

   c.JSON(http.StatusOK, users)


}


func Get(c *gin.Context) {


   ID := c.Param("id")

   var user entity.Users


   db := config.DB()

   results := db.Preload("Gender").Preload("Role").First(&user, ID)

   if results.Error != nil {

       c.JSON(http.StatusNotFound, gin.H{"error": results.Error.Error()})

       return

   }

   if user.ID == 0 {

       c.JSON(http.StatusNoContent, gin.H{})

       return

   }

   c.JSON(http.StatusOK, user)


}

func Getuserbyemail(c *gin.Context) {


   email := c.Param("email")

   var user entity.Users


   db := config.DB()

   results := db.Preload("Gender").Preload("Role").Where("email = ?", email).First(&user)

   if results.Error != nil {

       c.JSON(http.StatusNotFound, gin.H{"error": results.Error.Error()})

       return

   }


   c.JSON(http.StatusOK, user)


}


func Update(c *gin.Context) {


   var user entity.Users


   UserID := c.Param("id")


   db := config.DB()

   result := db.First(&user, UserID)//ดึงขึ้นมาก่อน

   if result.Error != nil {

       c.JSON(http.StatusNotFound, gin.H{"error": "id not found"})

       return

   }


   if err := c.ShouldBindJSON(&user); err != nil { //nil = ดี

       c.JSON(http.StatusBadRequest, gin.H{"error": "Bad request, unable to map payload"})

       return

   }

   if validationErr := user.Validate(); validationErr != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": validationErr.Error()}) // ส่ง error message ที่เรากำหนดไว้กลับไป
        return
    }

   result = db.Save(&user)//บันทึกลงฐานข้อมูล

   if result.Error != nil {

       c.JSON(http.StatusBadRequest, gin.H{"error": "Bad request"})

       return

   }


   c.JSON(http.StatusOK, gin.H{"message": "Updated successful"})

}

func Updateuserbyemail(c *gin.Context) {

    email := c.Param("email")
    db := config.DB()

    // === 1) ดึง user ตาม email ===
    var user entity.Users
    if err := db.Where("email = ?", email).First(&user).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "email not found"})
        return
    }

    // === 2) รับข้อมูลจาก JSON แต่ไม่ overwrite struct หลักทันที ===
    var payload entity.Users
    
    if err := c.ShouldBindJSON(&payload); err != nil {
        fmt.Println("Bind JSON error:", err)
        c.JSON(http.StatusBadRequest, gin.H{"error": "Bad JSON payload"})
        return
    }

    // === 3) อัปเดตเฉพาะฟิลด์ที่อนุญาตให้แก้ ===
    user.Username  = payload.Username
    user.FirstName = payload.FirstName
    user.LastName  = payload.LastName
    user.Age       = payload.Age
    user.BirthDay  = payload.BirthDay

    //ถ้ามี password 
    if payload.Password != "" {
        user.Password = payload.Password
    }

    // แก้ไข RoleID และ GenderID ถ้ามีการส่งมา
    if payload.RoleID != 0 {
        user.RoleID = payload.RoleID
    }
    if payload.GenderID != 0 {
        user.GenderID = payload.GenderID
    }
    //ลอง validation หน่อยจิ
    if validationErr := user.Validate(); validationErr != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": validationErr.Error()}) 
        return
    }
    // บันทึกการเปลี่ยนแปลง
    if err := db.Save(&user).Error; err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{
        "message": "Updated successful",
        "updated_user": user,
    })
}



func Delete(c *gin.Context) {


   id := c.Param("id")

   db := config.DB()

   if tx := db.Exec("DELETE FROM users WHERE id = ?", id); tx.RowsAffected == 0 {

       c.JSON(http.StatusBadRequest, gin.H{"error": "id not found"})

       return

   }

   c.JSON(http.StatusOK, gin.H{"message": "Deleted successful"})

}