import React, { useState, useEffect } from "react";
import {
    EditOutlined,
    DeleteOutlined,
    HistoryOutlined,
    MessageOutlined,
    UserOutlined,
    ClockCircleOutlined,
    CalendarOutlined,
    NumberOutlined,
    PlusOutlined,
    SearchOutlined,
} from "@ant-design/icons";
import {
    Button,
    Select,
    Input,
    Modal,
    Form,
    message,
    Popconfirm,
    Tag,
    DatePicker,
} from "antd";
import { GetMyChannels, UpdateChannel, DeleteChannel, GetAdminMessages, GetClubs, GetChannelsByClub, CreateChannel } from "../../../services/https";
import "./ChatManagement.css";
import dayjs, { Dayjs } from "dayjs";

const { Option } = Select;
const { TextArea } = Input;

// Type Definitions
interface ChatRoom {
    id: string;
    name: string;
    description: string;
    club: string;
    type: "general" | "event";
    members: number;
    todayMessages: number;
    totalMessages: number;
    eventDate?: string;
    duration?: number; // hours
}

interface MessageHistory {
    id: string;
    user: string;
    content: string;
    timestamp: string;
    rawTimestamp: string; // For filtering
    status: "active" | "edited" | "deleted";
    editHistory?: { content: string; timestamp: string }[];
}

interface Club {
    ID: number;
    club_name: string;
}

const ChatManagement: React.FC = () => {
    const [selectedClub, setSelectedClub] = useState<string>("");
    const [clubs, setClubs] = useState<Club[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [currentRoom, setCurrentRoom] = useState<ChatRoom | null>(null);
    const [editingRoom, setEditingRoom] = useState<ChatRoom | null>(null);
    const [form] = Form.useForm();
    const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
    const [messageHistory, setMessageHistory] = useState<MessageHistory[]>([]);

    // Filters
    const [filterDate, setFilterDate] = useState<Dayjs | null>(null);
    const [filterUser, setFilterUser] = useState<string>("");

    useEffect(() => {
        fetchClubs();
    }, []);

    useEffect(() => {
        if (selectedClub) {
            fetchRooms();
        }
    }, [selectedClub]);

    const fetchClubs = async () => {
        try {
            const res = await GetClubs();
            if (res.status === 200) {
                const clubData = Array.isArray(res.data) ? res.data : (res.data?.data || []);
                setClubs(clubData);
                if (clubData.length > 0) {
                    setSelectedClub(clubData[0].club_name);
                }
            }
        } catch (error) {
            console.error("Failed to fetch clubs");
        }
    };

    const fetchRooms = async () => {
        if (!selectedClub) return;

        const targetClub = clubs.find(c => c.club_name === selectedClub);
        if (!targetClub) {
            setChatRooms([]);
            return;
        }

        try {
            const res = await GetChannelsByClub(targetClub.ID.toString());
            if (res.status === 200) {
                // Transform API data to ChatRoom interface
                const rooms = res.data.map((c: any) => ({
                    id: c.ID.toString(),
                    name: c.channel_name, // Fixed: use snake_case from JSON tag
                    description: "No description",
                    club: c.club?.club_name || selectedClub,
                    type: "general",
                    members: c.members || 0,
                    todayMessages: c.today_messages || 0,
                    totalMessages: c.total_messages || 0,
                }));
                setChatRooms(rooms);
            } else {
                setChatRooms([]);
            }
        } catch (error) {
            message.error("Failed to fetch rooms");
        }
    };

    const fetchHistory = async (channelId: string) => {
        try {
            const res = await GetAdminMessages(channelId);
            if (res.status === 200) {
                // Map to MessageHistory interface
                const history = res.data.map((m: any) => ({
                    id: m.ID.toString(),
                    user: m.user?.firstname ? `${m.user.firstname} ${m.user.lastname || ''}`.trim() : (m.user?.email || "Unknown"), // Fixed: m.user (lowercase)
                    content: m.content, // Fixed: m.content (lowercase)
                    timestamp: new Date(m.CreatedAt).toLocaleString(),
                    rawTimestamp: m.CreatedAt,
                    status: m.is_deleted ? "deleted" : (m.is_edited ? "edited" : "active"), // Fixed: m.is_deleted/is_edited
                    editHistory: m.histories?.map((h: any) => ({ // Fixed: m.histories
                        content: h.content,
                        timestamp: new Date(h.CreatedAt).toLocaleString()
                    }))
                }));
                setMessageHistory(history);
            }
        } catch (error) {
            message.error("Failed to fetch history");
            setMessageHistory([]);
        }
    };

    // Handle Create/Edit
    const handleOpenModal = (room?: ChatRoom) => {
        setEditingRoom(room || null);
        if (room) {
            form.setFieldsValue({
                name: room.name,
                description: room.description,
                type: room.type,
                // Map other fields
            });
        } else {
            form.resetFields();
            form.setFieldsValue({ type: "general" });
        }
        setIsModalOpen(true);
    };

    const handleSave = async (values: any) => {
        try {
            if (editingRoom) {
                // Update: Use correct field names if backend expects PascalCase, but usually JSON binding handles it.
                // However, the controller uses `input entity.Channel` binding. 
                // Let's send key matching the struct JSON tags or PascalCase if standard.
                // Based on `UpdateChannel` in backend: `channel.ChannelName = input.ChannelName`
                // Input is `entity.Channel`. `ChannelName` has tag `json:"channel_name"`.

                const res = await UpdateChannel(editingRoom.id, { channel_name: values.name });
                if (res.status === 200) {
                    message.success("Updated");
                    fetchRooms();
                    setIsModalOpen(false);
                } else {
                    message.error("Failed update");
                }
            } else {
                // Create
                const targetClub = clubs.find(c => c.club_name === selectedClub);
                if (!targetClub) {
                    message.error("Club not found");
                    return;
                }

                // Backend `CreateChannel` binds JSON to `entity.Channel`.
                // `ChannelName` tag `json:"channel_name"`, `ClubID` tag `json:"club_id"`.
                const res = await CreateChannel({
                    channel_name: values.name,
                    club_id: targetClub.ID
                });

                if (res.status === 201) {
                    message.success("Created");
                    fetchRooms();
                    setIsModalOpen(false);
                } else {
                    message.error("Failed create");
                }
            }
        } catch (e) {
            message.error("Error saving");
        }
    };

    const handleDelete = async (id: string) => {
        try {
            const res = await DeleteChannel(id);
            if (res.status === 200) {
                message.success("Deleted");
                fetchRooms();
            } else {
                message.error("Failed delete");
            }
        } catch (error) {
            message.error("Error deleting");
        }
    };

    const handleViewHistory = async (room: ChatRoom) => {
        setCurrentRoom(room);
        setFilterDate(null);
        setFilterUser("");
        setIsHistoryOpen(true);
        await fetchHistory(room.id);
    };

    // Filter Logic
    const filteredHistory = messageHistory.filter(msg => {
        let matchesDate = true;
        let matchesUser = true;

        if (filterDate) {
            matchesDate = dayjs(msg.rawTimestamp).isSame(filterDate, 'day');
        }

        if (filterUser) {
            matchesUser = msg.user.toLowerCase().includes(filterUser.toLowerCase());
        }

        return matchesDate && matchesUser;
    });

    return (
        <div className="chat-management-container">
            {/* Header */}
            <div className="chat-management-header">
                <div className="chat-management-title">
                    <h2>Chat Room Management</h2>
                    <p>Create and manage sub-chats for your club</p>
                </div>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => handleOpenModal()}
                    style={{ background: "#FD9B3D", borderColor: "#FD9B3D" }}
                >
                    Create Sub-Chat
                </Button>
            </div>

            {/* Club Filter */}
            <div className="filter-section">
                <span>Select Club:</span>
                <Select
                    value={selectedClub}
                    style={{ width: 200 }}
                    onChange={setSelectedClub}
                    placeholder="Select a club"
                >
                    {clubs.map((club) => (
                        <Option key={club.ID} value={club.club_name}>
                            {club.club_name}
                        </Option>
                    ))}
                </Select>
                <span style={{ color: "#999", fontSize: "12px", marginLeft: "10px" }}>
                    {chatRooms.length} sub-chats
                </span>
            </div>

            {/* List */}
            <div className="sub-chats-card">
                <div className="sub-chats-header">Sub-Chats for {selectedClub}</div>

                {chatRooms.map((room) => (
                    <div key={room.id} className="chat-room-item">
                        <div className="chat-room-header">
                            <div className="chat-room-info">
                                <div className="chat-icon">
                                    {room.type === "event" ? <CalendarOutlined /> : <NumberOutlined />}
                                </div>
                                <div className="chat-details">
                                    <h4>{room.name}</h4>
                                    <p>{room.description}</p>
                                    {room.type === "event" && room.eventDate && (
                                        <div style={{ color: "#FD9B3D", fontSize: "12px", marginTop: "4px" }}>
                                            <CalendarOutlined /> {room.eventDate} ({room.duration} hours)
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="chat-actions">
                                <button className="action-btn btn-edit" onClick={() => handleOpenModal(room)}>
                                    <EditOutlined /> Edit
                                </button>
                                <button
                                    className="action-btn btn-history"
                                    onClick={() => handleViewHistory(room)}
                                >
                                    <HistoryOutlined /> History
                                </button>
                                <Popconfirm
                                    title="Delete chat room"
                                    description="Are you sure to delete this chat room?"
                                    onConfirm={() => handleDelete(room.id)}
                                    okText="Yes"
                                    cancelText="No"
                                >
                                    <button className="action-btn btn-delete">
                                        <DeleteOutlined /> Delete
                                    </button>
                                </Popconfirm>
                            </div>
                        </div>

                        <div className="chat-stats">
                            <div className="chat-stat-item">
                                <UserOutlined /> {room.members} members
                            </div>
                            <div className="chat-stat-item" style={{ color: "#52c41a" }}>
                                <ClockCircleOutlined /> {room.todayMessages} messages today
                            </div>
                            <div className="chat-stat-item" style={{ color: "#fa8c16" }}>
                                <MessageOutlined /> {room.totalMessages} total messages
                            </div>
                        </div>
                    </div>
                ))}
                {chatRooms.length === 0 && (
                    <div style={{ textAlign: "center", padding: "40px", color: "#999" }}>
                        No chat rooms found for this club.
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            <Modal
                title={editingRoom ? "Edit Sub-Chat" : "Create New Sub-Chat"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
            >
                <Form layout="vertical" form={form} onFinish={handleSave}>
                    <Form.Item
                        name="name"
                        label="Sub-Chat Name"
                        rules={[{ required: true, message: "Please enter a name" }]}
                    >
                        <Input placeholder="e.g. General Chat" />
                    </Form.Item>
                    <Form.Item name="description" label="Description">
                        <TextArea rows={3} placeholder="Description of the chat room..." />
                    </Form.Item>
                    <Form.Item name="type" label="Type">
                        <Select>
                            <Option value="general">General Topic</Option>
                            <Option value="event">Event Specific</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        noStyle
                        shouldUpdate={(prevValues, currentValues) =>
                            prevValues.type !== currentValues.type
                        }
                    >
                        {({ getFieldValue }) =>
                            getFieldValue("type") === "event" ? (
                                <>
                                    <Form.Item name="eventDate" label="Event Date & Time">
                                        <Input placeholder="YYYY-MM-DD HH:mm" />
                                        {/* In real app use DatePicker showTime */}
                                    </Form.Item>
                                    <Form.Item name="duration" label="Duration (hours)">
                                        <Input type="number" />
                                    </Form.Item>
                                </>
                            ) : null
                        }
                    </Form.Item>

                    <Form.Item style={{ marginTop: 20, textAlign: "right" }}>
                        <Button onClick={() => setIsModalOpen(false)} style={{ marginRight: 8 }}>
                            Cancel
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            style={{ background: "#FD9B3D", borderColor: "#FD9B3D" }}
                        >
                            Save
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>

            {/* History Modal */}
            <Modal
                title={`Message History - ${currentRoom?.name}`}
                open={isHistoryOpen}
                onCancel={() => setIsHistoryOpen(false)}
                footer={null}
                width={700}
                className="history-modal"
                styles={{ body: { maxHeight: '600px', overflowY: 'auto' } }}
            >
                <div style={{ marginBottom: 15, display: "flex", gap: 10 }}>
                    <DatePicker
                        placeholder="Select Date"
                        style={{ width: 150 }}
                        onChange={(date) => setFilterDate(date)}
                        value={filterDate}
                        format="DD/MM/YYYY" // Format for display
                    />
                    <Input
                        placeholder="Search User..."
                        style={{ width: 200 }}
                        prefix={<SearchOutlined />}
                        value={filterUser}
                        onChange={(e) => setFilterUser(e.target.value)}
                    />
                </div>
                <div className="history-list">
                    {filteredHistory.length > 0 ? (
                        filteredHistory.map((msg) => (
                            <div key={msg.id} className="history-item">
                                <div className="history-header">
                                    <span className="history-user">
                                        {msg.user}
                                        {msg.status === "deleted" && (
                                            <Tag color="red" style={{ marginLeft: 8 }}>
                                                Deleted
                                            </Tag>
                                        )}
                                        {msg.status === "edited" && (
                                            <Tag color="blue" style={{ marginLeft: 8 }}>
                                                Edited
                                            </Tag>
                                        )}
                                    </span>
                                    <span>{msg.timestamp}</span>
                                </div>
                                <div
                                    className={`history-content ${msg.status === "deleted" ? "deleted-msg" : ""
                                        }`}
                                >
                                    {msg.content}
                                </div>
                                {msg.editHistory && msg.editHistory.length > 0 && (
                                    <div className="edit-history">
                                        <strong>Edit History:</strong>
                                        {msg.editHistory.map((h, i) => (
                                            <div key={i}>
                                                {h.timestamp}: {h.content}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        <div style={{ textAlign: "center", padding: "20px", color: "#999" }}>
                            No messages found.
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
};

export default ChatManagement;
