import React, { useState, useEffect, useRef } from "react";
import {
    SendOutlined,
    PictureOutlined,
    EditOutlined,
    DeleteOutlined,
} from "@ant-design/icons";
import { Input, Button, Divider, Typography, message, Upload } from "antd";
import { GetMyChannels, GetMessages, CreateMessage, DeleteMessage, UpdateMessage, Getuserbyid, GetMe } from "../../services/https";
import "./ChatRoom.css";

const { Title } = Typography;

interface Channel {
    ID: number;
    channel_name: string;
    club_id: number;
    club?: {
        club_name: string;
    };
}

interface ChatMessage {
    ID: number;
    content: string;
    type: string;
    user_id: number;
    user?: {
        email: string;
        firstname: string;
    };

    CreatedAt: string;
    is_deleted?: boolean;
    is_edited?: boolean;
}

const ChatRoom: React.FC = () => {
    const [channels, setChannels] = useState<Channel[]>([]);
    const [activeChannelId, setActiveChannelId] = useState<number | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputValue, setInputValue] = useState("");

    const [currentUserEmail, setCurrentUserEmail] = useState<string>("");
    const [currentUserName, setCurrentUserName] = useState<string>("");
    const [fileList, setFileList] = useState<any[]>([]);

    const [editingMessageId, setEditingMessageId] = useState<number | null>(null);
    const [editValue, setEditValue] = useState("");

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        fetchChannels();
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            const res = await GetMe();
            if (res.status === 200) {
                setCurrentUserName(res.data.data.firstname + " " + res.data.data.lastname);
                setCurrentUserEmail(res.data.data.email);
            }
        } catch (error) {
            console.error("Failed to fetch user data", error);
        }
    }

    useEffect(() => {
        if (activeChannelId) {
            fetchMessages(activeChannelId);
            const interval = setInterval(() => {
                if (!editingMessageId) fetchMessages(activeChannelId);
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [activeChannelId, editingMessageId]);

    useEffect(() => {
        if (!editingMessageId) scrollToBottom();
    }, [messages]);

    const fetchChannels = async () => {
        try {
            const res = await GetMyChannels();
            if (res.status === 200) {
                setChannels(res.data);
                if (res.data.length > 0) {
                    setActiveChannelId(res.data[0].ID);
                }
            } else {
                message.error(res.data.error || "Failed to load channels");
            }
        } catch (error) {
            console.error(error);
        }
    };

    const fetchMessages = async (channelId: number) => {
        try {
            const res = await GetMessages(channelId.toString());
            if (res.status === 200) {
                setMessages(res.data);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleSend = async () => {
        if ((!inputValue.trim() && fileList.length === 0) || !activeChannelId) return;

        const formData = new FormData();
        formData.append("channel_id", activeChannelId.toString());

        if (fileList.length > 0) {
            formData.append("file", fileList[0].originFileObj);
            const isImage = fileList[0].type.startsWith("image/");
            formData.append("type", isImage ? "image" : "file");
            formData.append("content", "File Upload");
        } else {
            formData.append("type", "text");
            formData.append("content", inputValue);
        }

        try {
            const res = await CreateMessage(formData);
            if (res.status === 201) {
                setInputValue("");
                setFileList([]);
                fetchMessages(activeChannelId);
            } else {
                message.error("Failed to send");
            }
        } catch (error) {
            message.error("Error sending message");
        }
    };

    const startEdit = (msg: ChatMessage) => {
        setEditingMessageId(msg.ID);
        setEditValue(msg.content);
    };

    const cancelEdit = () => {
        setEditingMessageId(null);
        setEditValue("");
    };

    const saveEdit = async (id: number) => {
        if (!editValue.trim()) return;
        try {
            const res = await UpdateMessage(id.toString(), { content: editValue });
            if (res.status === 200) {
                message.success("Message updated");
                setEditingMessageId(null);
                setEditValue("");
                if (activeChannelId) fetchMessages(activeChannelId);
            } else {
                message.error("Failed to update");
            }
        } catch (error) {
            message.error("Error updating message");
        }
    };

    const handleDelete = async (id: number) => {
        try {
            const res = await DeleteMessage(id.toString());
            if (res.status === 200) {
                message.success("Deleted");
                if (activeChannelId) fetchMessages(activeChannelId);
            } else {
                message.error(res.data.error);
            }
        } catch (error) {
            message.error("Failed to delete");
        }
    };

    const groupedChannels: { [key: string]: Channel[] } = {};
    channels.forEach(ch => {
        const clubName = ch.club?.club_name || "Unknown Club";
        if (!groupedChannels[clubName]) groupedChannels[clubName] = [];
        groupedChannels[clubName].push(ch);
    });

    const activeChannel = channels.find(c => c.ID === activeChannelId);

    const uploadProps = {
        onRemove: () => {
            setFileList([]);
        },
        beforeUpload: (file: any) => {
            setFileList([file]);
            return false;
        },
        fileList,
    };

    const formatTime = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="chat-container">
            <div className="chat-sidebar">
                <div className="sidebar-header">
                    <Title level={4} style={{ margin: 0 }}>
                        My Clubs Chat
                    </Title>
                </div>
                <div className="sidebar-content">
                    {Object.keys(groupedChannels).map(clubName => (
                        <div key={clubName}>
                            <div className="header-club-name">{clubName}</div>
                            <div className="channel-list">
                                {groupedChannels[clubName].map(ch => (
                                    <div
                                        key={ch.ID}
                                        className={`channel-item ${activeChannelId === ch.ID ? "active" : ""}`}
                                        onClick={() => setActiveChannelId(ch.ID)}
                                    >
                                        <div className="channel-icon">#</div>
                                        <div className="channel-info">
                                            <div className="channel-name">{ch.channel_name}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Divider style={{ margin: "10px 0" }} />
                        </div>
                    ))}
                </div>
            </div>

            <div className="chat-main">
                {activeChannel ? (
                    <>
                        <div className="chat-header">
                            <div className="chat-header-title">
                                <span style={{ marginRight: 8, color: '#999' }}>#</span>
                                {activeChannel.channel_name}
                            </div>
                            <div className="chat-header-club">{activeChannel.club?.club_name}</div>
                        </div>
                        <div className="chat-messages">
                            {messages.map((msg) => {
                                const isMe = msg.user?.email === currentUserEmail;
                                const isEditing = editingMessageId === msg.ID;
                                const senderName = isMe ? currentUserName : (msg.user?.firstname || msg.user?.email || "Unknown");
                                const initial = senderName.charAt(0).toUpperCase();

                                return (
                                    <div key={msg.ID} className={`message-item ${isMe ? "me" : ""}`}>
                                        {!isMe && (
                                            <div className="message-avatar other">
                                                {initial}
                                            </div>
                                        )}

                                        <div className="message-content-wrapper">
                                            <div className="message-meta">
                                                <span className="sender-name">{senderName}</span>
                                                <span className="message-time">
                                                    {formatTime(msg.CreatedAt)}
                                                    {msg.is_edited && !msg.is_deleted && <span style={{ marginLeft: 4, fontStyle: 'italic', color: '#aaa' }}>(edited)</span>}
                                                </span>
                                            </div>

                                            {isEditing ? (
                                                <div className="edit-box">
                                                    <Input.TextArea
                                                        value={editValue}
                                                        onChange={(e) => setEditValue(e.target.value)}
                                                        autoSize
                                                    />
                                                    <div style={{ marginTop: 5, textAlign: "right" }}>
                                                        <Button size="small" type="text" onClick={cancelEdit}>Cancel</Button>
                                                        <Button size="small" type="primary" onClick={() => saveEdit(msg.ID)}>Save</Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    {msg.is_deleted ? (
                                                        <div className="message-bubble deleted">
                                                            <em>This message has been deleted</em>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <div className="message-bubble">
                                                                {msg.type === 'text' && msg.content}
                                                                {msg.type === 'image' && <img src={`http://localhost:8000${msg.content}`} alt="img" style={{ maxWidth: '200px' }} />}
                                                                {msg.type === 'file' && <a href={`http://localhost:8000${msg.content}`} target="_blank" rel="noreferrer">File Attachment</a>}
                                                            </div>
                                                            {isMe && (
                                                                <div className="message-actions">
                                                                    <span onClick={() => startEdit(msg)} className="action-link edit">
                                                                        <EditOutlined /> Edit
                                                                    </span>
                                                                    <span onClick={() => handleDelete(msg.ID)} className="action-link delete">
                                                                        <DeleteOutlined /> Delete
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </>
                                                    )}
                                                </>
                                            )}
                                        </div>

                                        {
                                            isMe && (
                                                <div className="message-avatar me">
                                                    {initial}
                                                </div>
                                            )
                                        }
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="chat-input-area">
                            <div className="input-toolbar">
                                <Upload {...uploadProps} showUploadList={false}>
                                    <Button icon={<PictureOutlined />} type="text" />
                                </Upload>
                                {fileList.length > 0 && <span style={{ fontSize: '12px', color: 'green' }}>File attached</span>}
                            </div>
                            <Input
                                placeholder="Type a message..."
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onPressEnter={handleSend}
                                className="chat-input"
                                bordered={false}
                            />
                            <Button
                                type="primary"
                                shape="round"
                                icon={<SendOutlined />}
                                onClick={handleSend}
                                style={{ backgroundColor: "#FD9B3D", borderColor: "#FD9B3D" }}
                            >
                                Send
                            </Button>
                        </div>
                    </>
                ) : (
                    <div style={{ padding: 20 }}>Select a channel to start chatting</div>
                )}
            </div>
        </div>
    );
};

export default ChatRoom;
