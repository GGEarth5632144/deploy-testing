package config

import (
	"fmt"
	"time"

	"example.com/SUT-CLUB/entity"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

var db *gorm.DB

func DB() *gorm.DB {
	return db
}

func ConnectionDB() {
	// Enable WAL mode for better concurrency
	database, err := gorm.Open(sqlite.Open("SUT-CLUB.db?cache=shared&_journal_mode=WAL"), &gorm.Config{})
	if err != nil {
		panic("failed to connect database")
	}

	// Connection Pool Settings
	sqlDB, err := database.DB()
	if err != nil {
		panic("failed to get sql.DB")
	}
	sqlDB.SetMaxIdleConns(10)
	sqlDB.SetMaxOpenConns(100)
	sqlDB.SetConnMaxLifetime(time.Hour)

	fmt.Println("connected database")
	db = database
}

func SetupDatabase() {

	db.AutoMigrate(
		// ----------------------------------------------------
		// [1] CORE ENTITIES
		// ----------------------------------------------------
		&entity.Users{},
		&entity.Roles{},
		&entity.Genders{},
		// ----------------------------------------------------
		// [2] CLUB & MANAGEMENT
		// ----------------------------------------------------
		&entity.ClubType{},
		&entity.Club{},
		&entity.ClubMember{},
		&entity.Channel{},
		&entity.Status{}, // สถานะกลาง (อนุมัติ, รอดำเนินการ, ยกเลิก)

		// ----------------------------------------------------
		// [3] ANNOUNCEMENT & COMMUNICATION
		// ----------------------------------------------------
		&entity.AnnouncementCategory{},
		&entity.Announcement{},
		&entity.AnnouncementComment{},
		&entity.AnnouncementReaction{},
		&entity.Message{},
		&entity.MessageHistory{},
		&entity.Image{},
		&entity.File{},

		// ----------------------------------------------------
		// [4] ACTIVITY & REGISTRATION
		// ----------------------------------------------------
		&entity.Activity{},
		&entity.ActivityRegistration{},
		&entity.Attendence{},
		&entity.Evaluation{},

		// ----------------------------------------------------
		// [5] PETITION & APPROVAL FLOW
		// ----------------------------------------------------
		&entity.PetitionType{},
		&entity.Form{},
		&entity.Petition{},
		&entity.PetitionAttachment{}, // ตารางกลางสำหรับยื่นคำร้อง
		&entity.PetitionLog{},
		&entity.ClubEditRequest{},
		&entity.ClubMember{},
		&entity.ActivityLog{},
		&entity.Approval{}, // ตารางการอนุมัติ (ใช้สำหรับ Budget/Activity)
		&entity.ClubRegistrationRequest{},
		&entity.ClubRequestMember{},

		// ----------------------------------------------------
		// [6] BUDGET & EXPENSE
		// ----------------------------------------------------
		&entity.Expense{},
		&entity.BudgetRecord{},
	)

	// Fix member_count: Synchronize with actual number of members in club_members table
	// This ensures data integrity by recalculating the count from the source of truth.
	db.Exec(`
		UPDATE clubs 
		SET member_count = (
			SELECT COUNT(*) 
			FROM club_members 
			WHERE club_members.club_id = clubs.id 
			AND club_members.deleted_at IS NULL
		)
	`)

	//real gender
	GenderMale := entity.Genders{Gender: "Male"}
	GenderFemale := entity.Genders{Gender: "Female"}

	db.FirstOrCreate(&GenderMale, entity.Genders{Gender: "Male"})
	db.FirstOrCreate(&GenderFemale, entity.Genders{Gender: "Female"})

	//real role
	RoleStaff := entity.Roles{Role: "Staff"}
	RoleUser := entity.Roles{Role: "User"}
	RoleAdmin := entity.Roles{Role: "Admin"}
	RoleClubmember := entity.Roles{Role: "Clubmember"}
	RoleClubadmin := entity.Roles{Role: "Clubadmin"}

	db.FirstOrCreate(&RoleStaff, entity.Roles{Role: "Staff"})
	db.FirstOrCreate(&RoleUser, entity.Roles{Role: "User"})
	db.FirstOrCreate(&RoleAdmin, entity.Roles{Role: "Admin"})
	db.FirstOrCreate(&RoleClubmember, entity.Roles{Role: "Clubmember"})
	db.FirstOrCreate(&RoleClubadmin, entity.Roles{Role: "Clubadmin"})

	//รหัสผ่านกับวันเกิด
	hashedPassword, _ := HashPassword("123456")
	BirthDay, _ := time.Parse("2006-01-02", "1988-11-12")

	//Test Staff
	Staff := &entity.Users{
		Username:  "GGEarth563214",
		FirstName: "ณัฐนันท์",
		LastName:  "วงษ์หาญ",
		Email:     "Nattanant563214@gmail.com",
		Age:       12,
		Password:  hashedPassword,
		BirthDay:  BirthDay,
		GenderID:  1,
		RoleID:    1,
	}
	db.FirstOrCreate(Staff, entity.Users{Email: "Nattanant563214@gmail.com"})

	//Test User
	User := &entity.Users{
		Username:  "kitichot123",
		FirstName: "กิตติโชติ",
		LastName:  "ทำรง",
		Email:     "kitichot@gmail.com",
		Age:       23,
		Password:  hashedPassword,
		BirthDay:  BirthDay,
		GenderID:  1,
		RoleID:    2,
	}
	db.FirstOrCreate(User, entity.Users{Email: "kitichot@gmail.com"})

	//Admin
	hashedPasswordAdmin, _ := HashPassword("admin")
	Admin := &entity.Users{
		Username:  "admin",
		FirstName: "admin",
		LastName:  "admin",
		Email:     "admin@gmail.com",
		Age:       99,
		Password:  hashedPasswordAdmin,
		BirthDay:  BirthDay,
		GenderID:  1,
		RoleID:    3,
	}
	db.FirstOrCreate(Admin, entity.Users{Email: "admin@gmail.com"})

	// Status (แก้ไขแล้ว: มีแค่ Name)
    StatusPending :=   entity.Status{Name: "Pending"}
    StatusApproved  := entity.Status{Name: "Approved"}
    StatusRejected  := entity.Status{Name: "Rejected"}

	// --- 1. Status (สถานะสำหรับ Petition) ---
    // ✅ ใช้แค่ฟิลด์ Name เท่านั้น
    db.FirstOrCreate(&StatusPending, StatusPending)
    db.FirstOrCreate(&StatusApproved, StatusApproved)
    db.FirstOrCreate(&StatusRejected, StatusRejected)

	// ----------------------------------------------------
    // [5] PETITION & APPROVAL FLOW (CATALOG SEED DATA)
    // ----------------------------------------------------
    
    // --- 1. PetitionType (ประเภทคำร้อง) ---
	// สร้างตัวแปรแยกเพื่อให้เรียกใช้ ID ได้ง่ายในภายหลัง

	// 1.1 หมวดกิจกรรมและโครงการ (สำคัญที่สุด)
	TypeProjectApproval := entity.PetitionType{Name: "คำร้องขออนุมัติจัดโครงการ"}
	db.FirstOrCreate(&TypeProjectApproval, entity.PetitionType{Name: "คำร้องขออนุมัติจัดโครงการ"})

	TypeProjectSummary := entity.PetitionType{Name: "รายงานผลการดำเนินงานโครงการ"}
	db.FirstOrCreate(&TypeProjectSummary, entity.PetitionType{Name: "รายงานผลการดำเนินงานโครงการ"})

	// 1.2 หมวดงบประมาณและการเงิน
	TypeBudgetRequest := entity.PetitionType{Name: "คำร้องขออนุมัติงบประมาณ"}
	db.FirstOrCreate(&TypeBudgetRequest, entity.PetitionType{Name: "คำร้องขออนุมัติงบประมาณ"})

	TypeReimbursement := entity.PetitionType{Name: "คำร้องขอเบิกจ่ายงบประมาณ"}
	db.FirstOrCreate(&TypeReimbursement, entity.PetitionType{Name: "คำร้องขอเบิกจ่ายงบประมาณ"})

	TypeAdvancePay := entity.PetitionType{Name: "คำร้องขอยืมเงินทดรองจ่าย"}
	db.FirstOrCreate(&TypeAdvancePay, entity.PetitionType{Name: "คำร้องขอยืมเงินทดรองจ่าย"})

	// 1.3 หมวดสถานที่และยานพาหนะ
	TypeVenue := entity.PetitionType{Name: "คำร้องขอใช้สถานที่"}
	db.FirstOrCreate(&TypeVenue, entity.PetitionType{Name: "คำร้องขอใช้สถานที่"})

	TypeVehicle := entity.PetitionType{Name: "คำร้องขอใช้ยานพาหนะมหาวิทยาลัย"}
	db.FirstOrCreate(&TypeVehicle, entity.PetitionType{Name: "คำร้องขอใช้ยานพาหนะมหาวิทยาลัย"})

	// 1.4 หมวดพัสดุและอุปกรณ์
	TypeEquipment := entity.PetitionType{Name: "คำร้องขอยืมพัสดุและอุปกรณ์"}
	db.FirstOrCreate(&TypeEquipment, entity.PetitionType{Name: "คำร้องขอยืมพัสดุและอุปกรณ์"})

	// 1.5 หมวดบริหารจัดการชมรม
	TypeClubEstablish := entity.PetitionType{Name: "คำร้องขอจัดตั้งและต่ออายุชมรม"}
	db.FirstOrCreate(&TypeClubEstablish, entity.PetitionType{Name: "คำร้องขอจัดตั้งและต่ออายุชมรม"})

	TypeCommitteeChange := entity.PetitionType{Name: "คำร้องขอเปลี่ยนแปลงคณะกรรมการชมรม"}
	db.FirstOrCreate(&TypeCommitteeChange, entity.PetitionType{Name: "คำร้องขอเปลี่ยนแปลงคณะกรรมการชมรม"})

	// 1.6 หมวดประชาสัมพันธ์
	TypePR := entity.PetitionType{Name: "คำร้องขออนุญาตประชาสัมพันธ์ภายใน"}
	db.FirstOrCreate(&TypePR, entity.PetitionType{Name: "คำร้องขออนุญาตประชาสัมพันธ์ภายใน"})

	// 1.7 หมวดทั่วไป
	TypeGeneral := entity.PetitionType{Name: "บันทึกข้อความทั่วไป"}
	db.FirstOrCreate(&TypeGeneral, entity.PetitionType{Name: "บันทึกข้อความทั่วไป"})
    
    // --- 2. Form (แบบฟอร์ม JSON) ---
	// ปรับปรุงข้อมูลให้สมจริง มีรายละเอียดครบถ้วน

	// 1. แบบฟอร์มเสนอโครงการ (Activity)
	// เน้นรายละเอียดการจัดงาน สถานที่ และวันที่
	FormActivity := entity.Form{
		Name: "แบบฟอร์มเสนอโครงการกิจกรรม (Activity Proposal)",
		FormData: `{
			"fields": [
				{"name": "ชื่อโครงการ (Project Name)", "type": "text"},
				{"name": "หลักการและเหตุผล (Rationale)", "type": "textarea"},
				{"name": "วัตถุประสงค์ (Objectives)", "type": "textarea"},
				{"name": "วันที่จัดกิจกรรม (Date)", "type": "date"},
				{"name": "สถานที่จัดงาน (Location)", "type": "text"},
				{"name": "จำนวนผู้เข้าร่วมโดยประมาณ (Participants)", "type": "number"},
				{"name": "งบประมาณที่ขอใช้ (Budget Requested)", "type": "number"}
			]
		}`,
	}

	// 2. แบบฟอร์มขอเบิกจ่ายงบประมาณ (Budget)
	// เน้นเรื่องเงิน เลขบัญชี และรายการค่าใช้จ่าย
	FormBudget := entity.Form{
		Name: "แบบฟอร์มขอเบิกจ่ายงบประมาณ (Budget Disbursement)",
		FormData: `{
			"fields": [
				{"name": "อ้างอิงชื่อโครงการ (Project Reference)", "type": "text"},
				{"name": "รายละเอียดค่าใช้จ่าย (Expense Details)", "type": "textarea"},
				{"name": "จำนวนเงินที่ขอเบิก (Total Amount)", "type": "number"},
				{"name": "ธนาคาร (Bank Name)", "type": "text"},
				{"name": "เลขที่บัญชี (Account Number)", "type": "text"},
				{"name": "ชื่อบัญชี (Account Name)", "type": "text"},
				{"name": "วันที่ต้องการใช้เงิน (Date Required)", "type": "date"},
				{"name": "ข้าพเจ้าขอรับรองว่าเอกสารหลักฐานถูกต้อง (Confirm)", "type": "checkbox"}
			]
		}`,
	}

	// 3. แบบฟอร์มทั่วไป/จองสถานที่ (General)
	// ใช้สำหรับเรื่องสัพเพเหระ หรือติดต่อฝ่ายอาคาร
	FormGeneral := entity.Form{
		Name: "แบบฟอร์มบันทึกข้อความทั่วไป (General Memo)",
		FormData: `{
			"fields": [
				{"name": "เรื่อง (Subject)", "type": "text"},
				{"name": "เรียน (To)", "type": "text"},
				{"name": "รายละเอียดความประสงค์ (Description)", "type": "textarea"},
				{"name": "วันที่ต้องการดำเนินการ (Action Date)", "type": "date"},
				{"name": "เบอร์โทรศัพท์ติดต่อกลับ (Contact Number)", "type": "text"},
				{"name": "หมายเหตุ (Remarks)", "type": "textarea"}
			]
		}`,
	}

	// 4. แบบฟอร์มจัดตั้งชมรม (Club Registration)
	// ข้อมูลสำคัญสำหรับตั้งชมรมใหม่
	FormClubRegis := entity.Form{
		Name: "แบบฟอร์มขอจัดตั้งชมรมใหม่ (New Club Registration)",
		FormData: `{
			"fields": [
				{"name": "ชื่อชมรมภาษาไทย (Thai Name)", "type": "text"},
				{"name": "ชื่อชมรมภาษาอังกฤษ (English Name)", "type": "text"},
				{"name": "วัตถุประสงค์ของชมรม (Objectives)", "type": "textarea"},
				{"name": "อาจารย์ที่ปรึกษา (Advisor Name)", "type": "text"},
				{"name": "จำนวนสมาชิกเริ่มต้น (Initial Members)", "type": "number"},
				{"name": "วิสัยทัศน์/พันธกิจ (Vision/Mission)", "type": "textarea"},
				{"name": "ข้าพเจ้าได้ศึกษาระเบียบการจัดตั้งแล้ว (Agree)", "type": "checkbox"}
			]
		}`,
	}

	// บันทึกลง Database
	// ใช้ Name เป็นตัวเช็คว่ามีอยู่แล้วหรือยัง
	db.FirstOrCreate(&FormActivity, entity.Form{Name: "แบบฟอร์มเสนอโครงการกิจกรรม (Activity Proposal)"})
	db.FirstOrCreate(&FormBudget, entity.Form{Name: "แบบฟอร์มขอเบิกจ่ายงบประมาณ (Budget Disbursement)"})
	db.FirstOrCreate(&FormGeneral, entity.Form{Name: "แบบฟอร์มบันทึกข้อความทั่วไป (General Memo)"})
	db.FirstOrCreate(&FormClubRegis, entity.Form{Name: "แบบฟอร์มขอจัดตั้งชมรมใหม่ (New Club Registration)"})

    // --- 3. Petition (CATALOG - รายการคำร้องที่มีให้เลือก) ---
    // 1. คำร้องขอจัดตั้งชมรม
    petitionEstablish := entity.Petition{
        Title:          "คำร้องขอจัดตั้งชมรม (Club Establishment)",
        Detail:         "สำหรับกลุ่มนักศึกษาที่ต้องการรวบรวมสมาชิกเพื่อขอจัดตั้งชมรมใหม่ในมหาวิทยาลัย",
        PetitionTypeID: TypeGeneral.ID,
        FormID:         FormClubRegis.ID,
    }
    db.FirstOrCreate(&petitionEstablish, entity.Petition{Title: "คำร้องขอจัดตั้งชมรม (Club Establishment)"})

    // 2. คำร้องขอจัดกิจกรรม
    petitionActivity := entity.Petition{
        Title:          "คำร้องขออนุมัติจัดกิจกรรม (Activity Approval)",
        Detail:         "สำหรับชมรมที่ต้องการจัดกิจกรรม โครงการ หรือค่ายอาสา ต้องยื่นขอล่วงหน้า 15 วัน",
        PetitionTypeID: TypeProjectApproval.ID,
        FormID:         FormActivity.ID,
    }
    db.FirstOrCreate(&petitionActivity, entity.Petition{Title: "คำร้องขออนุมัติจัดกิจกรรม (Activity Approval)"})

    // 3. คำร้องขอแก้ไขอาจารย์ที่ปรึกษา
    petitionAdvisor := entity.Petition{
        Title:          "คำร้องขอแก้ไขอาจารย์ที่ปรึกษา (Change Advisor)",
        Detail:         "สำหรับชมรมที่ต้องการเปลี่ยนแปลงรายชื่ออาจารย์ที่ปรึกษาประจำชมรม",
        PetitionTypeID: TypeGeneral.ID,
        FormID:         FormGeneral.ID,
    }
    db.FirstOrCreate(&petitionAdvisor, entity.Petition{Title: "คำร้องขอแก้ไขอาจารย์ที่ปรึกษา (Change Advisor)"})

    // 4. คำร้องขอเบิกงบประมาณ (แถมให้ ตาม Code เดิม)
    petitionBudget := entity.Petition{
        Title:          "คำร้องขอเบิกงบประมาณ (Budget Withdrawal)",
        Detail:         "สำหรับขอเบิกจ่ายงบประมาณสนับสนุนที่ได้รับการอนุมัติแล้ว",
        PetitionTypeID: TypeReimbursement.ID,
        FormID:         FormBudget.ID,
    }
    db.FirstOrCreate(&petitionBudget, entity.Petition{Title: "คำร้องขอเบิกงบประมาณ (Budget Withdrawal)"})

	// 1. ต้องมี ClubType ก่อน
    ClubTypeAcademic := entity.ClubType{Name: "Academic"}
    db.FirstOrCreate(&ClubTypeAcademic, entity.ClubType{Name: "Academic"})

    // 2. สร้าง Club ตัวอย่าง (เพื่อให้มี Club ID = 1)
    ClubTest := entity.Club{
        ClubName:    "IT Club",
        Description: "ชมรมสำหรับคนรักไอที",
        ClubTypeID:  ClubTypeAcademic.ID,
        StatusID:    StatusApproved.ID, // ใช้ Status Approved ที่สร้างไว้
        AdvisorID:   Admin.ID,          // สมมติให้ Admin เป็นที่ปรึกษา
    }
    db.FirstOrCreate(&ClubTest, entity.Club{ClubName: "IT Club"})

	// ----------------------------------------------------
    // [6] SEEDING ACTIVITIES & APPROVALS (FOR TESTING)
    // ----------------------------------------------------
    
    // 1. Activity: "Freshy Night 2025" (Pending)
    Activity1 := entity.Activity{
        Name:                "Freshy Night 2025",
        Budget:              25000,
        Location:            "Main Auditorium",
        VisibilityStatus:    "Public",
        MaxParticipants:     500,
        CurrentParticipants: 0,
        RegisterOpenAt:      time.Now(),
        RegisterCloseAt:     time.Now().AddDate(0, 1, 0),
        CreatedByID:         User.ID,      // User creates
        ClubID:              ClubTest.ID,  // IT Club
    }
    db.FirstOrCreate(&Activity1, entity.Activity{Name: "Freshy Night 2025"})

    // Approval for Activity 1 (Pending)
    Approval1 := entity.Approval{
        StatusID:   StatusPending.ID,
        UserID:     Staff.ID, // Staff receives the request
        ActivityID: Activity1.ID,
        ApproveAt:  time.Time{}, // Not yet approved
    }
    db.FirstOrCreate(&Approval1, entity.Approval{ActivityID: Activity1.ID})


    // 2. Activity: "Open House 2025" (Approved)
    Activity2 := entity.Activity{
        Name:                "Open House 2025",
        Budget:              50000,
        Location:            "Campus Grounds",
        VisibilityStatus:    "Public",
        MaxParticipants:     1000,
        CurrentParticipants: 150,
        RegisterOpenAt:      time.Now().AddDate(0, -1, 0),
        RegisterCloseAt:     time.Now(),
        CreatedByID:         User.ID,
        ClubID:              ClubTest.ID,
    }
    db.FirstOrCreate(&Activity2, entity.Activity{Name: "Open House 2025"})

    // Approval for Activity 2 (Approved)
    Approval2 := entity.Approval{
        StatusID:   StatusApproved.ID,
        UserID:     Admin.ID, // Admin approved
        ActivityID: Activity2.ID,
        ApproveAt:  time.Now(),
        Comment:    "Approved. Good plan.",
    }
    db.FirstOrCreate(&Approval2, entity.Approval{ActivityID: Activity2.ID})


    // 3. Activity: "Volunteer Camp" (Rejected)
    Activity3 := entity.Activity{
        Name:                "Volunteer Camp",
        Budget:              10000,
        Location:            "Rural Village",
        VisibilityStatus:    "Public",
        MaxParticipants:     50,
        CurrentParticipants: 0,
        RegisterOpenAt:      time.Now(),
        RegisterCloseAt:     time.Now().AddDate(0, 1, 0),
        CreatedByID:         User.ID,
        ClubID:              ClubTest.ID,
    }
    db.FirstOrCreate(&Activity3, entity.Activity{Name: "Volunteer Camp"})

    // Approval for Activity 3 (Rejected)
    Approval3 := entity.Approval{
        StatusID:   StatusRejected.ID,
        UserID:     Admin.ID, // Admin rejected
        ActivityID: Activity3.ID,
        ApproveAt:  time.Now(),
        Comment:    "Budget too high for this type of activity.",
    }
    db.FirstOrCreate(&Approval3, entity.Approval{ActivityID: Activity3.ID})
}
