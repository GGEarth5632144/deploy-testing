package communicationsystem

import (
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"time"

	"example.com/SUT-CLUB/config"
	"example.com/SUT-CLUB/entity"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// GET /me
func GetMe(c *gin.Context) {
	db := config.DB()
	email, exists := c.Get("email")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var user entity.Users
	if err := db.Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": user})
}

// GET /channels/my
func ListChannels(c *gin.Context) {
	var channels []entity.Channel
	db := config.DB()

	email, exists := c.Get("email")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var user entity.Users
	if err := db.Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	// Find clubs where user is a member
	var clubMembers []entity.ClubMember
	if err := db.Where("user_id = ?", user.ID).Find(&clubMembers).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var clubIDs []uint
	for _, cm := range clubMembers {
		clubIDs = append(clubIDs, cm.ClubID)
	}

	if len(clubIDs) == 0 {
		c.JSON(http.StatusOK, []entity.Channel{})
		return
	}

	// Find channels belonging to those clubs
	if err := db.Preload("Club").Where("club_id IN ?", clubIDs).Find(&channels).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, channels)
}

// GET /channels/:club_id
func ListChannelsByClub(c *gin.Context) {
	clubID := c.Param("club_id")
	var channels []entity.Channel
	db := config.DB()

	if err := db.Preload("Club").Where("club_id = ?", clubID).Find(&channels).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	type ChannelResponse struct {
		entity.Channel
		Members       int64 `json:"members"`
		TodayMessages int64 `json:"today_messages"`
		TotalMessages int64 `json:"total_messages"`
	}

	var response []ChannelResponse
	today := time.Now().Truncate(24 * time.Hour)

	for _, channel := range channels {
		var members int64
		var totalMessages int64
		var todayMessages int64

		// Count Members (Club Members)
		db.Model(&entity.ClubMember{}).Where("club_id = ?", channel.ClubID).Count(&members)

		// Count Total Messages
		db.Model(&entity.Message{}).Where("channel_id = ? AND is_deleted = ?", channel.ID, false).Count(&totalMessages)

		// Count Today Messages
		db.Model(&entity.Message{}).Where("channel_id = ? AND is_deleted = ? AND created_at >= ?", channel.ID, false, today).Count(&todayMessages)

		response = append(response, ChannelResponse{
			Channel:       channel,
			Members:       members,
			TodayMessages: todayMessages,
			TotalMessages: totalMessages,
		})
	}

	c.JSON(http.StatusOK, response)
}

// POST /channel
func CreateChannel(c *gin.Context) {
	var channel entity.Channel

	if err := c.ShouldBindJSON(&channel); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	db := config.DB()
	if err := db.Create(&channel).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Channel created successfully", "data": channel})
}

// GET /messages/:channel_id
func GetMessages(c *gin.Context) {
	channelID := c.Param("channel_id")
	var messages []entity.Message

	db := config.DB()
	// Preload User
	if err := db.Preload("User").Where("channel_id = ?", channelID).Order("created_at asc").Find(&messages).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, messages)
}

// POST /message
func CreateMessage(c *gin.Context) {
	// Multipart form for file upload
	content := c.PostForm("content")
	channelIDStr := c.PostForm("channel_id")
	msgType := c.PostForm("type") // text, image, file

	if msgType == "" {
		msgType = "text"
	}

	db := config.DB()
	email, exists := c.Get("email")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}
	var user entity.Users
	if err := db.Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not found"})
		return
	}

	channelID, err := strconv.ParseUint(channelIDStr, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid channel ID"})
		return
	}

	// Validate Membership (Security)
	var channel entity.Channel
	if err := db.First(&channel, channelID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Channel not found"})
		return
	}
	var member entity.ClubMember
	if err := db.Where("user_id = ? AND club_id = ?", user.ID, channel.ClubID).First(&member).Error; err != nil {
		c.JSON(http.StatusForbidden, gin.H{"error": "You are not a member of this club"})
		return
	}

	file, err := c.FormFile("file")
	var fileURL string
	if err == nil {
		// Ensure uploads directory exists
		uploadDir := "uploads"
		if _, err := os.Stat(uploadDir); os.IsNotExist(err) {
			os.Mkdir(uploadDir, 0755)
		}

		// Save file
		filename := uuid.New().String() + filepath.Ext(file.Filename)
		savePath := filepath.Join(uploadDir, filename)
		if err := c.SaveUploadedFile(file, savePath); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file"})
			return
		}
		fileURL = "/uploads/" + filename
	}

	finalContent := content
	if msgType != "text" && fileURL != "" {
		finalContent = fileURL
	} else if msgType != "text" && fileURL == "" {
		// Needs file for non-text
		c.JSON(http.StatusBadRequest, gin.H{"error": "File required for image/file type"})
		return
	}

	message := entity.Message{
		Content:   finalContent,
		Type:      msgType,
		UserID:    user.ID,
		ChannelID: uint(channelID),
	}

	if err := db.Create(&message).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Reload message with User to return full object
	db.Preload("User").First(&message, message.ID)

	c.JSON(http.StatusCreated, gin.H{"message": "Message sent", "data": message})
}

// PUT /message/:id
func UpdateMessage(c *gin.Context) {
	id := c.Param("id")
	var input struct {
		Content string `json:"content"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	db := config.DB()
	var msg entity.Message
	if err := db.First(&msg, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Message not found"})
		return
	}

	// Verify Ownership
	email, _ := c.Get("email")
	var user entity.Users
	db.Where("email = ?", email).First(&user)
	if msg.UserID != user.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Not your message"})
		return
	}

	// Save History
	history := entity.MessageHistory{
		Content:   msg.Content,
		MessageID: msg.ID,
	}
	db.Create(&history)

	msg.Content = input.Content
	msg.IsEdited = true
	db.Save(&msg)
	c.JSON(http.StatusOK, gin.H{"data": msg})
}

// DELETE /message/:id
func DeleteMessage(c *gin.Context) {
	id := c.Param("id")
	db := config.DB()
	var message entity.Message
	if err := db.First(&message, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Message not found"})
		return
	}

	// Verify Ownership
	email, _ := c.Get("email")
	var user entity.Users
	db.Where("email = ?", email).First(&user)
	if message.UserID != user.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Not your message"})
		return
	}

	// Soft Delete
	message.IsDeleted = true
	db.Save(&message)
	c.JSON(http.StatusOK, gin.H{"message": "Deleted"})
}

// PUT /channel/:id
func UpdateChannel(c *gin.Context) {
	id := c.Param("id")
	var input entity.Channel
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	db := config.DB()
	var channel entity.Channel
	if err := db.First(&channel, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Channel not found"})
		return
	}

	channel.ChannelName = input.ChannelName
	// Add other fields if necessary
	db.Save(&channel)
	c.JSON(http.StatusOK, gin.H{"data": channel})
}

// DELETE /channel/:id
func DeleteChannel(c *gin.Context) {
	id := c.Param("id")
	db := config.DB()
	var channel entity.Channel
	if err := db.First(&channel, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Channel not found"})
		return
	}

	db.Delete(&channel)
	c.JSON(http.StatusOK, gin.H{"message": "Channel deleted"})
}

// GET /admin/messages/:channel_id
func GetAdminMessages(c *gin.Context) {
	channelID := c.Param("channel_id")
	var messages []entity.Message

	db := config.DB()
	// Unscoped to get deleted messages, Preload User and Histories
	if err := db.Unscoped().Preload("User").Preload("Histories").Where("channel_id = ?", channelID).Order("created_at asc").Find(&messages).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, messages)
}
