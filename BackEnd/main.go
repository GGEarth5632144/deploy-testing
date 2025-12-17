package main

import (
	"fmt"
	"net/http"

	"github.com/gin-gonic/gin"

	"example.com/SUT-CLUB/config"

	approvals "example.com/SUT-CLUB/controller/activity-approval"
	evaluations "example.com/SUT-CLUB/controller/activity-evaluation"
	activitylogs "example.com/SUT-CLUB/controller/activitylog"
	clubs "example.com/SUT-CLUB/controller/club"
	clubmembers "example.com/SUT-CLUB/controller/clubmember"
	clubtypes "example.com/SUT-CLUB/controller/clubtype"
	communicationsystem "example.com/SUT-CLUB/controller/communication-system"
	genders "example.com/SUT-CLUB/controller/gender"
	petitionController "example.com/SUT-CLUB/controller/petition"
	petitionattatchment "example.com/SUT-CLUB/controller/petitionattatchment"
	formController "example.com/SUT-CLUB/controller/petitionform"
	petitionLogController "example.com/SUT-CLUB/controller/petitionlog"
	petitionTypeController "example.com/SUT-CLUB/controller/petitiontype"
	statusController "example.com/SUT-CLUB/controller/status"
	"example.com/SUT-CLUB/controller/upload"
	users "example.com/SUT-CLUB/controller/user"

	"example.com/SUT-CLUB/middlewares"
)

const PORT = "8000"

func main() {

	// open connection database
	config.ConnectionDB()

	// Generate databases
	config.SetupDatabase()

	r := gin.Default()

	r.Use(CORSMiddleware()) //ถ้าไม่เปิด → เว็บ frontend (เช่น React) จะเรียก API ไม่ได้

	r.Use(CORSMiddleware()) //ถ้าไม่เปิด → เว็บ frontend (เช่น React) จะเรียก API ไม่ได้

	// Static Files
	r.Static("/uploads", "./uploads")
	r.POST("/upload", upload.UploadImage)

	// Auth Route
	r.POST("/signup", users.SignUp) //ไม่ต้อง login ก่อนก็เข้าได้
	r.POST("/signin", users.SignIn)

	router := r.Group("/") //กลุ่มของ route ที่ต้องการให้มีการตรวจสอบสิทธิ์ก่อนเข้าใช้งาน
	// Public Routes
	r.GET("/clubs", clubs.ListClubs)
	r.GET("/club/:id", clubs.GetClub)
	r.GET("/clubtypes", clubtypes.ListClubTypes)
	r.GET("/clubtype/:id", clubtypes.GetClubType)

	{
		router.Use(middlewares.Authorizes())

		// User Route
		router.PUT("/user/:id", users.Update)
		router.GET("/users", users.GetAll)
		router.GET("/user/:id", users.Get)
		router.GET("/user/email/:email", users.Getuserbyemail)
		router.PUT("/user/email/:email", users.Updateuserbyemail)
		router.DELETE("/user/:id", users.Delete) //ลบ user

		// Club Route
		router.POST("/club", clubs.CreateClub)
		router.PUT("/club/:id", clubs.UpdateClub)
		router.DELETE("/club/:id", clubs.DeleteClub)

		// Club Edit Request Route
		router.POST("/club-edits", clubs.CreateEditRequest)
		router.GET("/club-edits", clubs.ListEditRequests)
		router.PUT("/club-edits/:id/approve", clubs.ApproveEditRequest)
		router.PUT("/club-edits/:id/reject", clubs.RejectEditRequest)

		// ClubType Route
		router.POST("/clubtype", clubtypes.CreateClubType)
		router.PUT("/clubtype/:id", clubtypes.UpdateClubType)
		router.DELETE("/clubtype/:id", clubtypes.DeleteClubType)

		// ClubMember Route
		router.GET("/clubmembers/:club_id", clubmembers.ListClubMembers)
		router.GET("/user-clubs/:user_id", clubmembers.ListUserClubs)
		router.PUT("/clubmember/:id", clubmembers.UpdateClubMember)
		router.POST("/join-club", clubmembers.JoinClub)
		router.GET("/is-member/:club_id/:user_id", clubmembers.GetMembershipStatus)
		router.DELETE("/leave-club/:club_id/:user_id", clubmembers.LeaveClub)

		// Club request
		router.POST("/club-request", clubs.CreateClubRequest)
		router.GET("/club-requests", clubs.GetClubRequests)
		router.GET("/club-request/:id", clubs.GetClubRequestByID)
		router.PUT("/club-request/:id/approve", clubs.ApproveClubRequest)
		router.PUT("/club-request/:id/reject", clubs.RejectClubRequest)
		router.GET("/my-club-requests/:user_id", clubs.GetMyClubRequests)

		// Activity Log Route
		router.GET("/activities", activitylogs.GetRecentActivities)

		// ----------------------------------------------------
		// ACTIVITY APPROVAL CONTROLLER (CRUD)
		// ----------------------------------------------------
		// ใช้สำหรับดูรายการคำขออนุมัติกิจกรรมทั้งหมด และอัปเดตสถานะ (Admin/Staff)
		router.POST("/activity-approvals", approvals.CreateActivityApproval)
		router.GET("/activity-approvals", approvals.GetActivityApprovals)
		router.GET("/activity-approvals/:id", approvals.GetActivityApprovalByID)
		router.PUT("/activity-approval/:id/status", approvals.UpdateActivityStatus)
		router.DELETE("/activity-approvals/:id", approvals.DeleteActivityApproval)

		// ----------------------------------------------------
		// [1] PETITION CONTROLLER (CRUD)
		// ----------------------------------------------------
		// ใช้สำหรับยื่น, ดู, แก้ไข, ลบ คำร้อง (ต้อง Login ก่อน)
		router.POST("/petitions", petitionController.CreatePetition)
		router.GET("/petitions", petitionController.GetAllPetition)
		router.GET("/petition/:id", petitionController.GetPetition)
		router.PUT("/petition/:id", petitionController.UpdatePetition)
		router.DELETE("/petition/:id", petitionController.DeletePetition)

		// ----------------------------------------------------
		// [2] PETITION LOG CONTROLLER (CRUD)
		// ----------------------------------------------------
		// ใช้สำหรับดูและสร้างประวัติการดำเนินการของคำร้อง
		router.GET("/petition_logs", petitionLogController.GetAllPetitionLogs)
		router.GET("/petition_logs/by_petition/:petition_id", petitionLogController.GetLogsByPetitionID)
		router.POST("/petition_log", petitionLogController.CreatePetitionLog)

		// ----------------------------------------------------
		// [3] STATUS CONTROLLER (Master Data - Full CRUD)
		// ----------------------------------------------------
		// ใช้สำหรับจัดการสถานะ (Pending, Approved, Rejected)
		router.GET("/statuses", statusController.GetAllStatuses)
		router.GET("/status/:id", statusController.GetStatus)
		router.POST("/status", statusController.CreateStatus)
		router.PUT("/status/:id", statusController.UpdateStatus)
		router.DELETE("/status/:id", statusController.DeleteStatus)

		// ----------------------------------------------------
		// [4] PETITION TYPE CONTROLLER (Master Data - Full CRUD)
		// ----------------------------------------------------
		// ใช้สำหรับจัดการประเภทคำร้อง
		router.GET("/petition_types", petitionTypeController.GetAllPetitionTypes)
		router.GET("/petition_type/:id", petitionTypeController.GetPetitionType)
		router.POST("/petition_type", petitionTypeController.CreatePetitionType)
		router.PUT("/petition_type/:id", petitionTypeController.UpdatePetitionType)
		router.DELETE("/petition_type/:id", petitionTypeController.DeletePetitionType)

		// ----------------------------------------------------
		// [5] FORM CONTROLLER (Master Data - Full CRUD)
		// ----------------------------------------------------
		// ใช้สำหรับจัดการแบบฟอร์ม
		router.GET("/forms", formController.GetAllForms)
		router.GET("/form/:id", formController.GetForm)
		router.POST("/form", formController.CreateForm)
		router.PUT("/form/:id", formController.UpdateForm)
		router.DELETE("/form/:id", formController.DeleteForm)

		// Evaluation Routes
		router.POST("/evaluation", evaluations.CreateEvaluation)
		router.GET("/evaluation/:id", evaluations.GetEvaluation)
		router.GET("/evaluations/activity/:activity_id", evaluations.ListEvaluationsByActivity)
		router.PUT("/evaluation/:id", evaluations.UpdateEvaluation)
		router.DELETE("/evaluation/:id", evaluations.DeleteEvaluation)

		// Communication System Routes (Chat)
		router.GET("/me", communicationsystem.GetMe)
		router.GET("/channels", communicationsystem.ListChannels)
		router.GET("/club-channels/:club_id", communicationsystem.ListChannelsByClub)
		router.POST("/channel", communicationsystem.CreateChannel)
		router.GET("/messages/:channel_id", communicationsystem.GetMessages)

		router.POST("/message", communicationsystem.CreateMessage)
		router.PUT("/message/:id", communicationsystem.UpdateMessage)
		router.DELETE("/message/:id", communicationsystem.DeleteMessage)

		// Admin Chat Management
		router.PUT("/channel/:id", communicationsystem.UpdateChannel)
		router.DELETE("/channel/:id", communicationsystem.DeleteChannel)
		router.GET("/admin/messages/:channel_id", communicationsystem.GetAdminMessages)

		router.POST("/petition-submissions", petitionattatchment.CreatePetitionSubmission)
	}

	r.GET("/genders", genders.GetAll) //ไม่ต้อง login ก่อนก็เข้าได้

	r.GET("/", func(c *gin.Context) { //ทดสอบว่า API ทำงานปกติหรือไม่
		c.String(http.StatusOK, "API RUNNING... PORT: %s", PORT)
	})

	fmt.Println("Server is starting on port " + PORT + "...")
    if err := r.Run(":" + PORT); err != nil {
        panic("Cannot start server: " + err.Error())
    }

	fmt.Println("Server is starting on port " + PORT + "...")
	if err := r.Run(":" + PORT); err != nil {
		panic("Cannot start server: " + err.Error())
	}

}

func CORSMiddleware() gin.HandlerFunc {

	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}

}
