package users

import (
	"errors"

	"net/http"

	"time"

	"github.com/gin-gonic/gin"

	"golang.org/x/crypto/bcrypt"

	"gorm.io/gorm"

	"example.com/SUT-CLUB/config"

	"example.com/SUT-CLUB/entity"

	"example.com/SUT-CLUB/services"

)


type (

   Authen struct {

       Email    string `json:"email"`

       Password string `json:"password"`

   }


   signUp struct {

        Username  string `json:"username" binding:"required"`
        Email     string `json:"email" binding:"required"`
        Password  string `json:"password" binding:"required"`

        FirstName string `json:"firstname"`
        LastName  string `json:"lastname"`

        Age      uint8     `json:"age"`
        BirthDay time.Time `json:"birthday"`

        GenderID uint `json:"gender_id"`

   }

)


func SignUp(c *gin.Context) {

   var payload signUp

   // Bind JSON payload to the struct

   if err := c.ShouldBindJSON(&payload); err != nil {

       c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})

       return

   }


   db := config.DB()

   var userCheck entity.Users


   // Check if the user with the provided email already exists

   result := db.Where("email = ?", payload.Email).First(&userCheck)

   if result.Error != nil && !errors.Is(result.Error, gorm.ErrRecordNotFound) {

       // If there's a database error other than "record not found"

       c.JSON(http.StatusInternalServerError, gin.H{"error": result.Error.Error()})

       return

   }


   if userCheck.ID != 0 {

       // If the user with the provided email already exists

       c.JSON(http.StatusConflict, gin.H{"error": "Email is already registered"})

       return

   }


   // Hash the user's password

   hashedPassword, _ := config.HashPassword(payload.Password)

    // Default Role = User (2)
    defaultRole := uint(2)

    // Default Gender (ถ้าไม่ส่งมา)
    gender := payload.GenderID
    if gender == 0 {
        gender = 1 // default = Male
    }


    // Create user
    user := entity.Users{
        Username:  payload.Username,
        Email:     payload.Email,
        Password:  hashedPassword,

        FirstName: payload.FirstName,
        LastName:  payload.LastName,

        Age:      payload.Age,
        BirthDay: payload.BirthDay,

        RoleID:   defaultRole,
        GenderID: gender,
    }

    if validationErr := user.Validate(); validationErr != nil {
		// ถ้า Validation ไม่ผ่าน (เช่น อายุ 0 หรือ Email ผิดรูปแบบ) ให้ส่ง Error 400 กลับไป
		c.JSON(http.StatusBadRequest, gin.H{"error": validationErr.Error()})
		return
	}

   // Save the user to the database

   if err := db.Create(&user).Error; err != nil {

       c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})

       return

   }

   c.JSON(http.StatusCreated, gin.H{"message": "Sign-up successful" , "user": user})

}


func SignIn(c *gin.Context) {

   var payload Authen

   var user entity.Users


   if err := c.ShouldBindJSON(&payload); err != nil {

       c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})

       return

   }

   // ค้นหา user ด้วย email ที่ผู้ใช้กรอกเข้ามา ตัวหน้าเล็กใหญ่ก็ได้
   if err := config.DB().Raw("SELECT * FROM users WHERE LOWER(email) = LOWER(?)", payload.Email).Scan(&user).Error; err != nil {

       c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})

       return

   }


   // ตรวจสอบรหัสผ่าน

   err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(payload.Password))

   if err != nil {

       c.JSON(http.StatusBadRequest, gin.H{"error": "password is incerrect"})

       return

   }


   jwtWrapper := services.JwtWrapper{

       SecretKey:       "SvNQpBN8y3qlVrsGAYYWoJJk56LtzFHx",

       Issuer:          "AuthService",

       ExpirationHours: 24,

   }


   signedToken, err := jwtWrapper.GenerateToken(user.Email)

   if err != nil {

       c.JSON(http.StatusBadRequest, gin.H{"error": "error signing token"})

       return

   }


   c.JSON(http.StatusOK, gin.H{"token_type": "Bearer", "token": signedToken, "id": user.ID})


}