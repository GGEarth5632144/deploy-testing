import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Typography, Button, Tabs, Modal, Form, Input, message, Avatar, List, Tag, Card, Row, Col, Empty, Spin, Select, Upload } from "antd";
import { UserOutlined, TeamOutlined, CalendarOutlined, SafetyCertificateOutlined, LoginOutlined, CheckCircleOutlined, LockOutlined, ShrinkOutlined, ArrowsAltOutlined, LogoutOutlined, EditOutlined, SaveOutlined, CloseOutlined, UploadOutlined } from "@ant-design/icons";
import { GetClubById, JoinClub, CheckMembership, GetClubMembers, Getuserbyemail, LeaveClub, CreateEditRequest, ListEditRequests, UpdateClubMember, UploadImage } from "../../services/https";
import type { ClubInterface } from "../../Interface/Club";
import type { ClubMemberInterface } from "../../Interface/ClubMember";
import type { userinterface } from "../../Interface/User";
import dayjs from "dayjs";
import { motion } from "framer-motion";
import "./ClubDetail.css";

const { Title, Paragraph, Text } = Typography;
const { TabPane } = Tabs;

const ClubDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [club, setClub] = useState<ClubInterface | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [isMember, setIsMember] = useState<boolean>(false);
    const [isJoinModalOpen, setIsJoinModalOpen] = useState<boolean>(false);
    const [isLeaveModalOpen, setIsLeaveModalOpen] = useState<boolean>(false);

    // Join Form State
    const [studentId, setStudentId] = useState<string>("");
    const [realName, setRealName] = useState<string>("");

    const [members, setMembers] = useState<ClubMemberInterface[]>([]);
    const [currentUser, setCurrentUser] = useState<userinterface | null>(null);
    const [isBannerShrunk, setIsBannerShrunk] = useState<boolean>(false);
    const [isEditMode, setIsEditMode] = useState<boolean>(false);
    const [editName, setEditName] = useState("");
    const [editDesc, setEditDesc] = useState("");
    const [editLogo, setEditLogo] = useState("");

    // Initial Data Fetch
    useEffect(() => {
        const init = async () => {
            setLoading(true);
            await fetchClubData();
            await fetchCurrentUserAndStatus();
            setLoading(false);
        };
        init();
    }, [id]);

    const fetchClubData = async () => {
        if (!id) return;
        const res = await GetClubById(id);
        if (res.status === 200) {
            setClub(res.data.data);
            setEditName(res.data.data.ClubName);
            setEditDesc(res.data.data.Description);
            setEditLogo(res.data.data.logo || "");
        } else {
            message.error("Club not found");
            navigate("/club");
        }
    };

    const fetchCurrentUserAndStatus = async () => {
        const email = localStorage.getItem("email");
        if (!email) return;

        const userRes = await Getuserbyemail(email);
        if (userRes.status === 200) {
            const user = userRes.data;
            setCurrentUser(user);

            if (id && user.ID) {
                const memberRes = await CheckMembership(id, String(user.ID));
                let isMem = false;
                if (memberRes.status === 200) {
                    setIsMember(memberRes.data.is_member);
                    isMem = memberRes.data.is_member;
                }

                // Fetch members if user is Admin, Staff, or a Member of the club
                if (user.role?.role === "Admin" || user.role?.role === "Staff" || isMem) {
                    fetchMembers();
                }
            }
        }
    };

    const fetchMembers = async () => {
        if (!id) return;
        const res = await GetClubMembers(id);
        if (res.status === 200 && res.data.data) {
            setMembers(res.data.data);
        } else {
            setMembers([]);
        }
    };

    const handleJoinClick = () => {
        if (!currentUser) {
            message.error("Please log in first");
            return;
        }
        setIsJoinModalOpen(true);
    };

    const confirmJoin = async () => {
        if (!id || !currentUser?.ID) return;

        const res = await JoinClub({
            club_id: Number(id),
            user_id: currentUser.ID,
            student_card_id: studentId,
            name: realName
        });

        if (res.status === 201) {
            message.success("Welcome to the club!");
            setIsJoinModalOpen(false);
            setIsMember(true);
            fetchClubData();
            fetchMembers();
            fetchCurrentUserAndStatus();
        } else {
            message.error(res.data.error || "Failed to join");
        }
    };

    const handleLeaveClub = () => {
        setIsLeaveModalOpen(true);
    };

    const confirmLeave = async () => {
        if (!id || !currentUser?.ID) return;

        const res = await LeaveClub(id, String(currentUser.ID));

        if (res.status === 200) {
            message.success("Left club successfully");
            setIsLeaveModalOpen(false);
            setIsMember(false);
            fetchClubData();
            fetchMembers();
            fetchCurrentUserAndStatus();
        } else {
            message.error(res.data.error || "Failed to leave club");
        }
    };

    const [editRequests, setEditRequests] = useState<any[]>([]);

    useEffect(() => {
        if (id) {
            fetchEditRequests();
        }
    }, [id]);

    const fetchEditRequests = async () => {
        // Fetch ALL requests for this club to show history
        const res = await ListEditRequests("", id);
        if (res.status === 200) {
            // Sort by ID descending to see latest first
            setEditRequests(res.data.data.sort((a: any, b: any) => b.ID - a.ID));
        }
    };

    const isClubLeader = members.some(m =>
        m.user_id === currentUser?.ID &&
        ["President", "Vice President", "Secretary", "Treasurer"].includes(m.position || "")
    );

    // Tabs Content Helper Functions
    const renderInfoTab = () => (
        <div className="tab-content" style={{ display: 'flex', flexDirection: 'column', minHeight: '300px' }}>
            <div style={{ marginBottom: 20 }}>
                <Title level={3} style={{ marginBottom: 8 }}>About Us</Title>
                <div style={{ width: '60px', height: '4px', background: 'linear-gradient(90deg, #FD6F3B, #FEC03C)', borderRadius: '2px' }}></div>
            </div>

            {/* Display Latest Request Status if exists - Only for Club Leaders */}
            {!isEditMode && isClubLeader && editRequests.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                    <Text strong style={{ fontSize: '1.1rem' }}>Latest Edit Request:</Text>
                    <div style={{
                        marginTop: 8,
                        padding: 16,
                        background: editRequests[0].status === "Pending" ? '#fffbe6' : editRequests[0].status === "Rejected" ? '#fff1f0' : '#f6ffed',
                        border: `1px solid ${editRequests[0].status === "Pending" ? '#ffe58f' : editRequests[0].status === "Rejected" ? '#ffa39e' : '#b7eb8f'}`,
                        borderRadius: 8
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                            <Tag color={editRequests[0].status === "Pending" ? "orange" : editRequests[0].status === "Rejected" ? "red" : "green"}>
                                {editRequests[0].status.toUpperCase()}
                            </Tag>
                            <span style={{ color: '#888', fontSize: '0.9rem' }}>{dayjs(editRequests[0].request_date || editRequests[0].CreatedAt).format("DD/MM/YYYY HH:mm")}</span>
                        </div>

                        {editRequests[0].status === "Rejected" && (
                            <div style={{ color: '#cf1322' }}>
                                <strong>Rejection Reason:</strong> {editRequests[0].admin_reason || "No reason provided."}
                            </div>
                        )}

                        {editRequests[0].status === "Pending" && (
                            <div style={{ color: '#d48806' }}>
                                Awaiting Admin approval.
                            </div>
                        )}
                        {editRequests[0].status === "Approved" && (
                            <div style={{ color: '#389e0d' }}>
                                Changes have been applied.
                            </div>
                        )}
                    </div>
                </div>
            )}

            <Paragraph style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#555', marginBottom: 30, flex: 1 }}>
                {isEditMode ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                            <Text strong>Club Name (Request Change)</Text>
                            <Input
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                style={{ fontSize: '1.2rem', fontWeight: 600, marginTop: 8 }}
                            />
                        </div>
                        <div>
                            <Text strong>Description (Request Change)</Text>
                            <Input.TextArea
                                value={editDesc}
                                onChange={(e) => setEditDesc(e.target.value)}
                                rows={6}
                                style={{ marginTop: 8 }}
                            />
                        </div>
                        <div>
                            <Text strong>Logo (Request Change)</Text>
                            <Upload
                                name="logo"
                                listType="picture"
                                maxCount={1}
                                customRequest={async ({ file, onSuccess, onError }) => {
                                    const res = await UploadImage(file as File);
                                    if (res.status === 200) {
                                        setEditLogo(res.data.url);
                                        message.success("Image uploaded successfully");
                                        if (onSuccess) onSuccess("ok");
                                    } else {
                                        message.error("Upload failed");
                                        if (onError) onError(new Error("Upload failed"));
                                    }
                                }}
                                showUploadList={false}
                            >
                                <Button icon={<UploadOutlined />}>Click to Upload Logo</Button>
                            </Upload>
                            {editLogo && (
                                <div style={{ marginTop: 8 }}>
                                    <Text type="secondary">Current Logo URL: </Text>
                                    <Text code>{editLogo}</Text>
                                    <br />
                                    <img src={`http://localhost:8000${editLogo}`} alt="Preview" style={{ marginTop: 8, maxWidth: '100px', maxHeight: '100px', objectFit: 'cover' }} />
                                </div>
                            )}
                        </div>
                        <Button
                            type="primary"
                            icon={<SaveOutlined />}
                            onClick={async () => {
                                const res = await CreateEditRequest({
                                    club_id: Number(id),
                                    club_name: editName,
                                    description: editDesc,
                                    logo: editLogo,
                                });
                                if (res.status === 201) {
                                    message.success("Edit request submitted to Admin!");
                                    setIsEditMode(false);
                                    fetchEditRequests(); // Refresh status
                                } else {
                                    message.error("Failed to submit request");
                                }
                            }}
                            className="primary-gradient-btn"
                            style={{ alignSelf: 'start', marginTop: 8 }}
                        >
                            Submit Changes for Approval
                        </Button>
                    </div>
                ) : (
                    club?.description || "No description provided."
                )}
            </Paragraph>

            <div className="info-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: 40 }}>
                <div className="info-item">
                    <div className="info-label" style={{ fontSize: '0.9rem', color: '#999', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Established</div>
                    <div className="info-value" style={{ fontSize: '1.2rem', fontWeight: 600, color: '#333' }}>
                        <CalendarOutlined style={{ marginRight: 8, color: '#FD6F3B' }} />
                        {club?.established && dayjs(club.established).year() > 1
                            ? dayjs(club.established).format("MMMM D, YYYY")
                            : "Unknown"}
                    </div>
                </div>

                <div className="info-item">
                    <div className="info-label" style={{ fontSize: '0.9rem', color: '#999', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Members</div>
                    <div className="info-value" style={{ fontSize: '1.2rem', fontWeight: 600, color: '#333' }}>
                        <TeamOutlined style={{ marginRight: 8, color: '#FD6F3B' }} />
                        {club?.member_count || 0} Active Members
                    </div>
                </div>
            </div>

            {/* Leave Club Button at the BOTTOM */}
            {isMember && (
                <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid #f0f0f0', textAlign: 'center' }}>
                    <Button
                        danger
                        type="text"
                        icon={<LogoutOutlined />}
                        onClick={handleLeaveClub}
                        style={{ color: '#ff4d4f' }}
                    >
                        Leave Club
                    </Button>
                </div>
            )}
        </div>
    );

    const renderMembersTab = () => (
        <div className="tab-content">
            <div style={{ marginBottom: 24 }}>
                <Title level={4}>Club Members ({members.length})</Title>
            </div>

            <List
                itemLayout="horizontal"
                dataSource={members}
                renderItem={(item) => (
                    <List.Item style={{ padding: '16px 24px', background: '#f9f9f9', marginBottom: 12, borderRadius: 12, border: '1px solid #eee' }}>
                        <List.Item.Meta
                            avatar={<Avatar size={48} src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${item.user?.username}`} />}
                            title={
                                <span style={{ fontWeight: 600, fontSize: '16px', color: '#333', display: 'flex', alignItems: 'center' }}>
                                    {item.name || `${item.user?.firstname} ${item.user?.lastname}`}
                                    {currentUser?.ID === item.user_id && (
                                        <Tag color="#FD6F3B" style={{ marginLeft: 8, borderRadius: 12, fontWeight: 700, border: 'none' }}>YOU</Tag>
                                    )}
                                </span>
                            }
                            description={
                                isEditMode ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <Select
                                            defaultValue={item.position}
                                            style={{ width: 140 }}
                                            onChange={async (value) => {
                                                const res = await UpdateClubMember(String(item.ID), { position: value });
                                                if (res.status === 200) {
                                                    message.success("Position updated!");
                                                    fetchMembers(); // Refresh list
                                                } else {
                                                    message.error("Failed to update position");
                                                }
                                            }}
                                            size="small"
                                        >
                                            <Select.Option value="Member">Member</Select.Option>
                                            <Select.Option value="Staff">Staff</Select.Option>
                                            <Select.Option value="Secretary">Secretary</Select.Option>
                                            <Select.Option value="Treasurer">Treasurer</Select.Option>
                                            <Select.Option value="Vice President">Vice President</Select.Option>
                                            <Select.Option value="President">President</Select.Option>
                                        </Select>
                                        <span style={{ color: '#888', fontSize: '0.9rem' }}><UserOutlined /> {item.student_card_id}</span>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
                                        <Tag color="geekblue" style={{ margin: 0 }}>{item.position || "Member"}</Tag>
                                        <span style={{ color: '#888', fontSize: '0.9rem' }}><UserOutlined /> {item.student_card_id}</span>
                                    </div>
                                )
                            }
                        />
                    </List.Item>
                )
                }
            />
        </div >
    );

    const renderActivitiesTab = () => (
        <div className="tab-content">
            <div style={{ marginBottom: 20 }}>
                <Title level={4}>Upcoming Activities</Title>
            </div>
            <Empty description="No activities scheduled yet." image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </div>
    );

    if (loading) {
        return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><Spin size="large" /></div>;
    }

    const userRole = currentUser?.role?.role;
    const isRestricted = userRole === "Staff" || userRole === "Admin";

    return (
        <motion.div
            className="club-detail-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {/* Clickable Banner for Members */}
            <div
                className={`club-banner ${isBannerShrunk ? 'shrunk' : ''}`}
                style={{
                    // Use uploaded logo as background, or a nice gradient if none
                    backgroundImage: club?.logo
                        ? `url(http://localhost:8000${club.logo})`
                        : 'linear-gradient(120deg, #fdfbfb 0%, #ebedee 100%)',
                    backgroundColor: club?.logo ? 'transparent' : '#eee', // Updated
                    cursor: 'pointer'
                }}
                onClick={() => setIsBannerShrunk(!isBannerShrunk)}
            >
                {/* If no logo, we can perhaps show a placeholder pattern or just keep it simple */}
                <div className="club-banner-overlay" style={{ background: club?.logo ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.1)' }}>
                    <h1 className="club-title" style={{ fontSize: isBannerShrunk ? '2rem' : '3.5rem', color: club?.logo ? '#fff' : '#333' }}>{club?.club_name}</h1>
                    {!isBannerShrunk && (
                        <div className="club-advisor" style={{ color: club?.logo ? '#fff' : '#555' }}>
                            <UserOutlined /> Advisor: {club?.advisor ? `${club.advisor.firstname} ${club.advisor.lastname}` : "TBA"}
                        </div>
                    )}
                    <div className="banner-toggle-hint" style={{ color: club?.logo ? '#fff' : '#555' }}>
                        {isBannerShrunk ? <ArrowsAltOutlined /> : <ShrinkOutlined />} {isBannerShrunk ? "Expand" : "Shrink"} Banner
                    </div>
                </div>
                {/* Edit Button for Club Admin */}
                {/* Check if user is a leader of THIS club (President, VP, etc.) */}
                {members.some(m =>
                    m.user_id === currentUser?.ID &&
                    ["President", "Vice President", "Secretary", "Treasurer"].includes(m.position || "")
                ) && (
                        <Button
                            type="primary"
                            icon={isEditMode ? <CloseOutlined /> : <EditOutlined />}
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsEditMode(!isEditMode);
                            }}
                            style={{
                                position: 'absolute',
                                top: 20,
                                right: 20,
                                zIndex: 10,
                                backgroundColor: isEditMode ? '#ff4d4f' : '#fff',
                                color: isEditMode ? '#fff' : '#FD6F3B',
                                border: 'none',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                            }}
                        >
                            {isEditMode ? "Cancel Edit" : "Edit Club"}
                        </Button>
                    )}
            </div>

            <div className="club-content-grid" style={{ display: (isMember || userRole === "Admin") ? 'block' : 'flex' }}>
                {/* 
                   If Member: Display block allows resizing full width easily.
                   If Non-Member: Display flex keeps sidebar.
                   Note: CSS for .club-content-grid also has `align-items: flex-start` which works for flex.
                   We need to ensure .club-main-content takes width.
                */}
                <div className="club-main-content" style={{ width: '100%', flex: 1 }}>
                    <Tabs defaultActiveKey="1" size="large">
                        <TabPane tab={<span><CheckCircleOutlined /> Information</span>} key="1">
                            {renderInfoTab()}
                        </TabPane>

                        {(isMember || userRole === "Admin") && (
                            <>
                                <TabPane tab={<span><TeamOutlined /> Members</span>} key="2">
                                    {renderMembersTab()}
                                </TabPane>
                                <TabPane tab={<span><CalendarOutlined /> Activities</span>} key="3">
                                    {renderActivitiesTab()}
                                </TabPane>
                            </>
                        )}
                    </Tabs>
                </div>

                {/* Sidebar - Hide if member or admin */}
                {(!isMember && userRole !== "Admin") && (
                    <div className="club-sidebar">
                        <div className="club-sidebar-card">
                            <Title level={4} style={{ marginBottom: 24 }}>Membership</Title>

                            {isRestricted ? (
                                <div style={{ color: '#888', fontStyle: 'italic', padding: '12px', background: '#f5f5f5', borderRadius: '8px', textAlign: 'center' }}>
                                    Staff and Admins cannot join clubs.
                                </div>
                            ) : (
                                <Button
                                    type="primary"
                                    className="join-btn"
                                    block
                                    icon={<LoginOutlined />}
                                    onClick={handleJoinClick}
                                >
                                    Join Club Now
                                </Button>
                            )}

                            <div style={{ marginTop: 24, textAlign: 'left' }}>
                                <Text type="secondary">
                                    Join our community to access exclusive content, participate in events, and connect with other members.
                                </Text>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <Modal
                title="Join Club"
                open={isJoinModalOpen}
                onCancel={() => setIsJoinModalOpen(false)}
                onOk={confirmJoin}
                okText="Confirm Join"
                okButtonProps={{ className: "primary-gradient-btn" }}
            >
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <TeamOutlined style={{ fontSize: 48, color: '#FD6F3B' }} />
                    <Paragraph style={{ marginTop: 16 }}>
                        You are about to join <strong>{club?.club_name}</strong>.
                        Please provide your details below.
                    </Paragraph>
                </div>
                <Form layout="vertical">
                    <Form.Item label="Full Name (Real Name)" required>
                        <Input
                            placeholder="e.g. Somchai JaiDee"
                            value={realName}
                            onChange={(e) => setRealName(e.target.value)}
                            size="large"
                        />
                    </Form.Item>
                    <Form.Item label="Student Card ID" required>
                        <Input
                            placeholder="e.g. B6400000"
                            value={studentId}
                            onChange={(e) => setStudentId(e.target.value)}
                            size="large"
                        />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="Leave Club"
                open={isLeaveModalOpen}
                onCancel={() => setIsLeaveModalOpen(false)}
                onOk={confirmLeave}
                okText="Yes, Leave"
                okType="danger"
                cancelText="Cancel"
            >
                <p>Are you sure you want to leave this club?</p>
            </Modal>
        </motion.div >
    );
};

export default ClubDetail;
