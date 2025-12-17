package entity

import (
	"fmt"
	"errors"
	"time"

	"github.com/asaskevich/govalidator"
)
type MultiError struct {
	Errors []string
}

// validaterule.go
// Error returns a single string representation of all errors.
func (e *MultiError) Error() string {
	return fmt.Sprintf("validation failed with %d error(s): %v", len(e.Errors), e.Errors)
}

// Add appends a new error message.
func (e *MultiError) Add(err string) {
	e.Errors = append(e.Errors, err)
}

// HasErrors checks if any errors were added.
func (e *MultiError) HasErrors() bool {
	return len(e.Errors) > 0
}

func (u *Users) Validate() error {

    verrors := &MultiError{}

    // 1. เช็ค Email (ห้ามว่าง + ต้องเป็นรูปแบบ email)
    if govalidator.IsNull(u.Email) {
        verrors.Add("email is required")
    } else if !govalidator.IsEmail(u.Email) {
        verrors.Add("email is invalid")
    }

    // 2. เช็ค Password (ห้ามว่าง)
    if govalidator.IsNull(u.Password) {
        verrors.Add("password is required")
    }

    // ส่วนอื่นๆ (Username, FirstName, LastName, Age, Birthday) ลบทิ้งเรียบ!

    if verrors.HasErrors() {
        return verrors
    }
    return nil
}

func (s *Status) Validate() error {
	if govalidator.IsNull(s.Name) {
		return errors.New("status name is required")
	}
	return nil
}

func (r *Roles) Validate() error {
	if govalidator.IsNull(r.Role) {
		return errors.New("role name is required")
	}
	return nil
}

func (pt *PetitionType) Validate() error {
	if govalidator.IsNull(pt.Name) {
		return errors.New("petition type name is required")
	}
	return nil
}

func (f *Form) Validate() error {
	if govalidator.IsNull(f.Name) {
		return errors.New("form name is required")
	}
	if govalidator.IsNull(f.FormData) {
		return errors.New("form data is required")
	}
	return nil
}

func (pl *PetitionLog) Validate() error {
	if govalidator.IsNull(pl.Action) {
		return errors.New("action is required")
	}
	if govalidator.IsNull(pl.Note) {
		return errors.New("note/reason is required")
	}

	// เช็ค FK ห้ามเป็น 0 (ต้องเชื่อมกับตารางแม่)
	if pl.UserID == 0 {
		return errors.New("user id is required")
	}
	if pl.PetitionID == 0 {
		return errors.New("petition id is required")
	}

	return nil
}

func (pa *PetitionAttachment) Validate() error {
	// เช็ค Foreign Keys ว่าเชื่อมโยงครบถ้วนไหม
	if pa.UserID == 0 {
		return errors.New("user id is required")
	}
	if pa.ClubID == 0 {
		return errors.New("club id is required")
	}
	if pa.PetitionID == 0 {
		return errors.New("petition id is required")
	}
	if pa.StatusID == 0 {
		return errors.New("status id is required")
	}

	// เช็คเวลาส่ง (ห้ามเป็นเวลาว่างเปล่า และห้ามเป็นอนาคต)
	if pa.SubmittedAt.IsZero() {
		return errors.New("submitted time is required")
	}
	if pa.SubmittedAt.After(time.Now().Add(5 * time.Minute)) { // เผื่อเวลา Server เหลื่อมล้ำนิดหน่อย
		return errors.New("submitted time cannot be in the future")
	}

	return nil
}

func (p *Petition) Validate() error {
	if govalidator.IsNull(p.Title) {
		return errors.New("title is required")
	}
	if govalidator.IsNull(p.Detail) {
		return errors.New("detail is required")
	}

	// เช็ค FK ว่าเลือกประเภทและฟอร์มมาหรือยัง
	if p.PetitionTypeID == 0 {
		return errors.New("petition type is required")
	}
	if p.FormID == 0 {
		return errors.New("form id is required")
	}
	return nil
}

func (msg *Message) Validate() error {
	if govalidator.IsNull(msg.Content) {
		return errors.New("message content is required")
	}

	// เช็ค FK ว่าผูกกับ User และ Channel หรือยัง
	if msg.UserID == 0 {
		return errors.New("user id is required")
	}
	if msg.ChannelID == 0 {
		return errors.New("channel id is required")
	}

	return nil
}

func (img *Image) Validate() error {
	if govalidator.IsNull(img.ImageURL) {
		return errors.New("image url is required")
	}

	// ต้องผูกกับ Message เสมอ (รูปต้องมีที่มา)
	if img.MessageID == 0 {
		return errors.New("message id is required")
	}

	return nil
}

func (g *Genders) Validate() error {
	if govalidator.IsNull(g.Gender) {
		return errors.New("gender is required")
	}
	return nil
}

func (f *File) Validate() error {
	if govalidator.IsNull(f.FileURL) {
		return errors.New("file url is required")
	}

	// ต้องผูกกับ Message เสมอ
	if f.MessageID == 0 {
		return errors.New("message id is required")
	}

	return nil
}

func (exp *Expense) Validate() error {
	if govalidator.IsNull(exp.ExpenseName) {
		return errors.New("expense name is required")
	}
	if govalidator.IsNull(exp.Category) {
		return errors.New("category is required")
	}

	// จำนวนเงินต้องมากกว่า 0 (จ่าย 0 บาทไม่ได้)
	if exp.Amount <= 0 {
		return errors.New("amount must be greater than 0")
	}

	// วันที่จ่ายเงินห้ามว่าง
	if exp.Date.IsZero() {
		return errors.New("expense date is required")
	}

	return nil
}

func (e *Evaluation) Validate() error {
	// เช็คคะแนน (สมมติว่าเป็นสเกล 1-5)
	if e.Rating < 1 || e.Rating > 5 {
		return errors.New("overall rating must be between 1 and 5")
	}
	if e.ContentRating < 1 || e.ContentRating > 5 {
		return errors.New("content rating must be between 1 and 5")
	}
	if e.OrgRating < 1 || e.OrgRating > 5 {
		return errors.New("organization rating must be between 1 and 5")
	}
	if e.EngageRating < 1 || e.EngageRating > 5 {
		return errors.New("engagement rating must be between 1 and 5")
	}

	// คอมเมนต์ห้ามว่าง (ถ้า Business Logic บอกว่าไม่บังคับ ก็ลบบรรทัดนี้ออกได้ครับ)
	if govalidator.IsNull(e.Comment) {
		return errors.New("comment is required")
	}

	// เช็คความสัมพันธ์ (สำคัญมาก เพื่อกันการมั่วข้อมูล)
	if e.UserID == 0 {
		return errors.New("user id is required")
	}
	if e.ActivityID == 0 {
		return errors.New("activity id is required")
	}
	if e.ActivityRegistrationID == 0 {
		return errors.New("activity registration id is required")
	}
	// ของเพื่อน (ถ้าตกลงว่าจะใช้)
	if e.AttendenceID == 0 {
		return errors.New("attendance id is required")
	}

	return nil
}

func (ct *ClubType) Validate() error {
	if govalidator.IsNull(ct.Name) {
		return errors.New("club type name is required")
	}
	return nil
}

func (c *Club) Validate() error {
	if govalidator.IsNull(c.ClubName) {
		return errors.New("club name is required")
	}
	if govalidator.IsNull(c.Description) {
		return errors.New("description is required")
	}

	// ต้องระบุความสัมพันธ์ให้ครบ
	if c.ClubTypeID == 0 {
		return errors.New("club type is required")
	}
	if c.AdvisorID == 0 {
		return errors.New("advisor is required")
	}
	if c.StatusID == 0 {
		return errors.New("status is required")
	}

	return nil
}

func (ch *Channel) Validate() error {
	if govalidator.IsNull(ch.ChannelName) {
		return errors.New("channel name is required")
	}

	// ต้องผูกกับชมรมเสมอ (ห้องลอยๆ ไม่ได้)
	if ch.ClubID == 0 {
		return errors.New("club id is required")
	}

	return nil
}

func (b *BudgetRecord) Validate() error {
	// ยอดเงินที่ใช้จ่ายจริง ต้องมากกว่า 0
	if b.AmountSpent <= 0 {
		return errors.New("amount spent must be greater than 0")
	}

	// ต้องระบุเวลาอนุมัติ/บันทึก
	if b.ApproveAt.IsZero() {
		return errors.New("approve time is required")
	}

	// เช็คความสัมพันธ์
	if b.ActivityID == 0 {
		return errors.New("activity id is required")
	}
	if b.StatusID == 0 {
		return errors.New("status id is required")
	}
	if b.ExpenseID == 0 {
		return errors.New("expense id is required")
	}

	return nil
}

func (a *Attendence) Validate() error {
	// เวลาเช็คอินห้ามว่าง (ถึงจะเป็น String ก็ต้องมีค่า)
	if govalidator.IsNull(a.CheckedIn) {
		return errors.New("check-in time is required")
	}

	// เช็คความสัมพันธ์
	if a.UserID == 0 {
		return errors.New("user id is required")
	}
	if a.ActivityID == 0 {
		return errors.New("activity id is required")
	}
	if a.StatusID == 0 {
		return errors.New("status id is required")
	}

	return nil
}

func (app *Approval) Validate() error {
	// ต้องระบุเวลาที่ทำการอนุมัติ
	if app.ApproveAt.IsZero() {
		return errors.New("approval time is required")
	}

	// ความเห็นห้ามว่าง (ควรระบุเหตุผลในการอนุมัติ/ไม่อนุมัติ)
	if govalidator.IsNull(app.Comment) {
		return errors.New("comment is required")
	}

	// เช็คความสัมพันธ์ (สำคัญมาก ห้ามลอยแพ)
	if app.UserID == 0 {
		return errors.New("approver (user) is required")
	}
	if app.ActivityID == 0 {
		return errors.New("activity id is required")
	}
	if app.AttachmentID == 0 {
		return errors.New("petition attachment id is required")
	}
	if app.StatusID == 0 {
		return errors.New("status id is required")
	}

	return nil
}

func (ar *AnnouncementReaction) Validate() error {
	if govalidator.IsNull(ar.ReactionType) {
		return errors.New("reaction type is required")
	}

	// เช็คความสัมพันธ์
	if ar.AnnouncementID == 0 {
		return errors.New("announcement id is required")
	}
	if ar.UserID == 0 {
		return errors.New("user id is required")
	}

	return nil
}

func (ac *AnnouncementComment) Validate() error {
	if govalidator.IsNull(ac.CommentText) {
		return errors.New("comment text is required")
	}

	// เช็คความสัมพันธ์
	if ac.AnnouncementID == 0 {
		return errors.New("announcement id is required")
	}
	if ac.UserID == 0 {
		return errors.New("user id is required")
	}

	return nil
}

func (ac *AnnouncementCategory) Validate() error {
	if govalidator.IsNull(ac.Name) {
		return errors.New("category name is required")
	}
	return nil
}

func (a *Announcement) Validate() error {
	if govalidator.IsNull(a.Title) {
		return errors.New("title is required")
	}
	if govalidator.IsNull(a.Content) {
		return errors.New("content is required")
	}

	// เช็คความสัมพันธ์
	if a.ClubID == 0 {
		return errors.New("club id is required")
	}
	if a.CategoryID == 0 {
		return errors.New("category id is required")
	}

	// เวลาที่เผยแพร่ห้ามว่าง
	if a.PublishedAt.IsZero() {
		return errors.New("published date is required")
	}

	return nil
}

func (ar *ActivityRegistration) Validate() error {
	// เช็คความสัมพันธ์ (สำคัญมาก)
	if ar.UserID == 0 {
		return errors.New("user id is required")
	}
	if ar.ActivityID == 0 {
		return errors.New("activity id is required")
	}
	if ar.StatusID == 0 {
		return errors.New("status id is required")
	}

	// เวลาลงทะเบียนห้ามว่าง
	if ar.RegisterAt.IsZero() {
		return errors.New("register time is required")
	}

	// Logic เพิ่มเติม: ถ้ามีการยกเลิก (CancelAt ไม่เป็นเวลา 0)
	// เวลายกเลิก ต้องอยู่ "หลัง" เวลาลงทะเบียนเสมอ
	if !ar.CancelAt.IsZero() && ar.CancelAt.Before(ar.RegisterAt) {
		return errors.New("cancel time must be after register time")
	}

	return nil
}

func (a *Activity) Validate() error {
	// 1. เช็คข้อมูลพื้นฐาน
	if govalidator.IsNull(a.Location) {
		return errors.New("location is required")
	}
	if govalidator.IsNull(a.VisibilityStatus) {
		return errors.New("visibility status is required")
	}

	// 2. เช็คจำนวนคน (ต้องรับได้อย่างน้อย 1 คน)
	if a.MaxParticipants <= 0 {
		return errors.New("max participants must be greater than 0")
	}
	// (Optional) เช็คว่าคนสมัครเกินจำนวนรับหรือยัง? (Logic นี้อาจไปอยู่ใน Controller ตอนคนกดสมัคร)
	if a.CurrentParticipants > a.MaxParticipants {
		return errors.New("participants exceeded maximum limit")
	}

	// 3. เช็คเวลา (สำคัญมาก!)
	// วันปิดรับสมัคร ต้องอยู่ "หลัง" วันเปิดรับสมัครเสมอ
	if a.RegisterCloseAt.Before(a.RegisterOpenAt) {
		return errors.New("register close time must be after open time")
	}

	// 4. เช็คความสัมพันธ์
	if a.CreatedByID == 0 {
		return errors.New("creator (user) is required")
	}
	if a.ClubID == 0 {
		return errors.New("club id is required")
	}
	// AttachmentID ถ้ากิจกรรมต้องเกิดจากคำร้องเท่านั้น ก็ต้องเช็คครับ
	if a.AttachmentID == 0 {
		return errors.New("petition attachment id is required")
	}

	return nil
}

func (cm *ClubMember) Validate() error {
	if cm.ClubID == 0 {
		return errors.New("club id is required")
	}
	if cm.UserID == 0 {
		return errors.New("user id is required")
	}
	return nil
}
