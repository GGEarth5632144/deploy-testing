import React, { useState, useEffect } from "react";
import { Table, Button, Modal, Form, Input, message, Popconfirm, Space, Card, Typography, InputNumber, Steps, Select, DatePicker, Result, Statistic, Row, Col, Progress, Tag, List, Avatar, Descriptions, Divider, Upload } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, UserOutlined, CalendarOutlined, CheckCircleOutlined, TeamOutlined, TrophyOutlined, RiseOutlined, ClockCircleOutlined, ExclamationCircleOutlined, ReloadOutlined, AppstoreOutlined, UploadOutlined } from "@ant-design/icons";
import { GetClubs, CreateClub, UpdateClub, DeleteClub, GetClubTypes, GetuserAll, Getuserbyemail, GetClubMembers, UpdateClubMember, GetRecentActivities, ListEditRequests, ApproveEditRequest, RejectEditRequest, GetClubRequests, ApproveClubRequest, RejectClubRequest, CreateClubType, UpdateClubType, DeleteClubType, UploadImage } from "../../../services/https";
import type { ClubInterface } from "../../../Interface/Club";
import type { ActivityLogInterface } from "../../../Interface/ActivityLog";
import type { ClubTypeInterface } from "../../../Interface/ClubType";
import type { userinterface } from "../../../Interface/User";
import type { ClubMemberInterface } from "../../../Interface/ClubMember";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { motion } from "framer-motion";
import "./ClubManagement.css";

dayjs.extend(relativeTime);

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const ClubManagement: React.FC = () => {
    const [clubs, setClubs] = useState<ClubInterface[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [searchText, setSearchText] = useState("");

    // Current User State
    const [currentUser, setCurrentUser] = useState<userinterface | null>(null);

    // Wizard State
    const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);
    const [currentStep, setCurrentStep] = useState<number>(0);
    const [form] = Form.useForm();
    const [formData, setFormData] = useState<any>({});
    const [editingId, setEditingId] = useState<number | null>(null);

    // Advanced Delete Modal State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
    const [deleteTarget, setDeleteTarget] = useState<ClubInterface | null>(null);

    // Security Inputs
    const [deleteClubNameInput, setDeleteClubNameInput] = useState<string>("");
    const [staffNameInput, setStaffNameInput] = useState<string>("");
    const [staffIdInput, setStaffIdInput] = useState<string>("");
    const [captchaInput, setCaptchaInput] = useState<string>("");
    const [generatedCaptcha, setGeneratedCaptcha] = useState<string>("");

    // Member Management State
    const [isMemberModalOpen, setIsMemberModalOpen] = useState<boolean>(false);
    const [currentClubMembers, setCurrentClubMembers] = useState<ClubMemberInterface[]>([]);
    const [currentClubName, setCurrentClubName] = useState<string>("");
    const [memberLoading, setMemberLoading] = useState<boolean>(false);

    // Data for Dropdowns
    const [clubTypes, setClubTypes] = useState<ClubTypeInterface[]>([]);
    const [users, setUsers] = useState<userinterface[]>([]);
    const [recentActivities, setRecentActivities] = useState<ActivityLogInterface[]>([]);
    const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);

    // Edit Requests State
    const [editRequests, setEditRequests] = useState<any[]>([]);
    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [rejectReason, setRejectReason] = useState("");
    const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
    const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

    // Club Request Creation State
    const [clubRequests, setClubRequests] = useState<any[]>([]);
    const [isClubRequestListOpen, setIsClubRequestListOpen] = useState(false);
    const [rejectClubRequestID, setRejectClubRequestID] = useState<string | null>(null);
    const [isRejectClubRequestModalOpen, setIsRejectClubRequestModalOpen] = useState(false);

    // Club Type Management State
    const [isClubTypeManagementOpen, setIsClubTypeManagementOpen] = useState(false);
    const [isClubTypeModalOpen, setIsClubTypeModalOpen] = useState(false);
    const [editingClubType, setEditingClubType] = useState<ClubTypeInterface | null>(null);
    const [typeForm] = Form.useForm();

    const generateCaptcha = () => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let result = "";
        for (let i = 0; i < 4; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setGeneratedCaptcha(result);
    };

    const fetchCurrentUser = async () => {
        const email = localStorage.getItem("email");
        if (email) {
            const res = await Getuserbyemail(email);
            if (res.status === 200) {
                setCurrentUser(res.data);
            }
        }
    };

    const fetchClubs = async () => {
        setLoading(true);
        const res = await GetClubs();
        if (res.status === 200) {
            setClubs(res.data.data);
        } else {
            message.error("Failed to fetch clubs");
        }
        setLoading(false);
    };

    // Club Type Management Handlers
    const handleClubTypeSubmit = async (values: any) => {
        if (editingClubType) {
            const res = await UpdateClubType(editingClubType.ID?.toString() || "", values);
            if (res.status === 200) {
                message.success("Club Type updated");
                fetchData(); // calls getclubtypes
                setIsClubTypeModalOpen(false);
            } else {
                message.error(res.data.error || "Update failed");
            }
        } else {
            const res = await CreateClubType(values);
            if (res.status === 201) {
                message.success("Club Type created");
                fetchData();
                setIsClubTypeModalOpen(false);
            } else {
                message.error(res.data.error || "Create failed");
            }
        }
    };

    const handleDeleteClubType = async (id: string) => {
        const res = await DeleteClubType(id);
        if (res.status === 200) {
            message.success("Club Type deleted");
            fetchData();
        } else {
            message.error(res.data.error || "Delete failed");
        }
    };

    const fetchActivities = async () => {
        const res = await GetRecentActivities();
        if (res.status === 200) {
            setRecentActivities(res.data.data);
        }
    };

    const fetchRequests = async () => {
        const res = await ListEditRequests("Pending");
        if (res.status === 200) {
            setEditRequests(res.data.data || []);
        }
    }

    const fetchClubRequests = async () => {
        const res = await GetClubRequests();
        if (res.status === 200) {
            setClubRequests(res.data.data || []);
        }
    };

    const fetchData = async () => {
        const typesRes = await GetClubTypes();
        if (typesRes.status === 200) {
            setClubTypes(typesRes.data.data || typesRes.data);
        }

        const usersRes = await GetuserAll();
        if (usersRes.status === 200) {
            setUsers(Array.isArray(usersRes.data) ? usersRes.data : usersRes.data.data || []);
        }
    };

    useEffect(() => {
        fetchClubs();
        fetchData();
        fetchCurrentUser();
        fetchActivities();
        fetchRequests();
        fetchClubRequests();
    }, []);

    const handleCreate = () => {
        if (currentUser?.role?.role === "Staff") {
            setIsClubRequestListOpen(true);
            return;
        }
        setEditingId(null);
        setCurrentStep(0);
        form.resetFields();
        setFormData({});
        setIsWizardOpen(true);
    };

    const handleEdit = (record: ClubInterface) => {
        setEditingId(record.ID!);
        setCurrentStep(0);

        form.setFieldsValue({
            club_name: record.club_name,
            description: record.description,
            clubtype_id: record.clubtype_id,
            advisor_id: record.advisor_id,
            established: record.established ? dayjs(record.established) : null,
        });

        setFormData({
            club_name: record.club_name,
            description: record.description,
            clubtype_id: record.clubtype_id,
            advisor_id: record.advisor_id,
            established: record.established ? dayjs(record.established) : null,
        });
        setIsWizardOpen(true);
    };

    const openDeleteModal = (record: ClubInterface) => {
        setDeleteTarget(record);
        setDeleteClubNameInput("");
        setStaffNameInput("");
        setStaffIdInput("");
        setCaptchaInput("");
        generateCaptcha();
        setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;

        const res = await DeleteClub(deleteTarget.ID!.toString());
        if (res.status === 200) {
            message.success("Club deleted successfully");
            fetchClubs();
            fetchActivities();
            setIsDeleteModalOpen(false);
            setDeleteTarget(null);
        } else {
            message.error("Failed to delete club");
        }
    };

    const fetchMembers = async (clubId: number) => {
        setMemberLoading(true);
        const res = await GetClubMembers(clubId.toString());
        if (res.status === 200) {
            setCurrentClubMembers(res.data.data || []); // Handle null data if empty
        } else {
            setCurrentClubMembers([]);
        }
        setMemberLoading(false);
    };

    const openMemberModal = (record: ClubInterface) => {
        setCurrentClubName(record.club_name || "Unknown Club");
        fetchMembers(record.ID!);
        setIsMemberModalOpen(true);
    };

    const handleUpdatePosition = async (memberId: number, position: string, clubId: number) => {
        const res = await UpdateClubMember(memberId.toString(), { Position: position });
        if (res.status === 200) {
            message.success("Position updated successfully");
            fetchMembers(clubId); // Refresh list
        } else {
            message.error("Failed to update position");
        }
    };

    const handleApproveRequest = async (id: string) => {
        const res = await ApproveEditRequest(id);
        if (res.status === 200) {
            message.success("Request approved!");
            fetchRequests();
            fetchClubs(); // Refresh clubs data as it might have changed
        } else {
            message.error("Failed to approve request");
        }
    };

    const handleRejectRequest = async () => {
        if (!rejectTargetId || !rejectReason) return;
        const res = await RejectEditRequest(rejectTargetId, rejectReason);
        if (res.status === 200) {
            message.success("Request rejected.");
            setIsRejectModalOpen(false);
            setRejectReason("");
            setRejectTargetId(null);
            fetchRequests();
        } else {
            message.error("Failed to reject request");
        }
    }

    const handleApproveClubCreation = async (id: string) => {
        const res = await ApproveClubRequest(id);
        if (res.status === 200) {
            message.success("Club Creation Approved!");
            fetchClubRequests();
            fetchClubs();
        } else {
            message.error("Failed to approve club creation");
        }
    };

    const handleRejectClubCreation = async () => {
        if (!rejectClubRequestID || !rejectReason) return;
        const res = await RejectClubRequest(rejectClubRequestID, rejectReason);
        if (res.status === 200) {
            message.success("Club Creation Rejected.");
            setIsRejectClubRequestModalOpen(false);
            setRejectReason("");
            setRejectClubRequestID(null);
            fetchClubRequests();
        } else {
            message.error("Failed to reject club creation");
        }
    };



    const isDeleteEnabled = () => {
        if (!currentUser || !deleteTarget) return false;

        const isClubNameCorrect = deleteClubNameInput === deleteTarget.club_name;
        const isStaffNameCorrect = staffNameInput === `${currentUser.firstname} ${currentUser.lastname}`;
        const isStaffIdCorrect = staffIdInput === currentUser.ID?.toString();
        const isCaptchaCorrect = captchaInput === generatedCaptcha;

        return isClubNameCorrect && isStaffNameCorrect && isStaffIdCorrect && isCaptchaCorrect;
    };

    const next = async () => {
        try {
            const values = await form.validateFields();
            setFormData({ ...formData, ...values });
            setCurrentStep(currentStep + 1);
        } catch (error) {
            console.log("Validate Failed:", error);
        }
    };

    const prev = () => {
        setCurrentStep(currentStep - 1);
    };

    const handleFinish = async () => {
        const payload = {
            ...formData,
            status_id: 1, // Default Active
            established: formData.established ? formData.established.toDate() : new Date(),
        };

        let res;
        if (editingId) {
            res = await UpdateClub(editingId.toString(), payload);
        } else {
            res = await CreateClub(payload);
        }

        if (res.status === 201 || res.status === 200) {
            setCurrentStep(currentStep + 1); // Move to Success Step
            fetchClubs();
            fetchActivities();
        } else {
            message.error(res.data.error || "Failed to save club");
        }
    };

    const steps = [
        {
            title: 'Club Info',
            content: (
                <Form form={form} layout="vertical" name="clubForm">
                    <Form.Item
                        name="club_name"
                        label="Club Name"
                        rules={[
                            { required: true, message: "Please enter club name" },
                            {
                                validator: async (_, value) => {
                                    if (!value) return Promise.resolve();
                                    const exists = clubs.some(c => c.club_name?.toLowerCase() === value.toLowerCase() && c.ID !== editingId);
                                    if (exists) {
                                        return Promise.reject(new Error("Club name already exists"));
                                    }
                                    return Promise.resolve();
                                }
                            }
                        ]}
                    >
                        <Input placeholder="Enter club name" size="large" />
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="Description"
                        rules={[{ required: true, message: "Please enter description" }]}
                    >
                        <TextArea rows={4} placeholder="Enter description" />
                    </Form.Item>

                    <Form.Item
                        name="logo"
                        label="Club Logo URL"
                        rules={[{ required: true, message: "Please upload a club logo" }]}
                    >
                        <Upload
                            name="logo"
                            listType="picture"
                            maxCount={1}
                            // Removed beforeUpload={() => false} to allow customRequest to run
                            customRequest={async ({ file, onSuccess, onError }) => {
                                const res = await UploadImage(file as File);
                                if (res.status === 200) {
                                    // Set form value to the returned URL
                                    form.setFieldsValue({ logo: res.data.url });
                                    message.success(`${(file as File).name} uploaded successfully`);
                                    if (onSuccess) onSuccess("ok");
                                } else {
                                    message.error(`${(file as File).name} upload failed.`);
                                    if (onError) onError(new Error("Upload failed"));
                                }
                            }}
                        >
                            <Button icon={<UploadOutlined />}>Click within area to Upload Logo</Button>
                        </Upload>
                        {/* Hidden input to hold the URL string for binding */}
                        <Form.Item name="logo" noStyle>
                            <Input type="hidden" />
                        </Form.Item>
                    </Form.Item>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="clubtype_id"
                                label="Club Type"
                                rules={[{ required: true, message: "Please select club type" }]}
                            >
                                <Select placeholder="Select a type" size="large">
                                    {clubTypes.map(type => (
                                        <Option key={type.ID} value={type.ID}>{type.name}</Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="advisor_id"
                                label="Advisor (Staff Only)"
                                rules={[{ required: true, message: 'Please select an advisor' }]}
                            >
                                <Select placeholder="Select an advisor" size="large" showSearch optionFilterProp="children">
                                    {users
                                        .filter(user => user.role?.role === "Staff")
                                        .map(user => (
                                            <Option key={user.ID} value={user.ID}>
                                                {user.firstname} {user.lastname} ({user.email})
                                            </Option>
                                        ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    {!editingId && (
                        <>
                            <div style={{ marginBottom: 16, fontWeight: 600 }}>Initial Members (Min. 5 w/ Name & ID)</div>
                            <Form.List
                                name="initial_members"
                                rules={[
                                    {
                                        validator: async (_, members) => {
                                            if (!members || members.length < 5) {
                                                return Promise.reject(new Error('At least 5 initial members are required'));
                                            }
                                        },
                                    },
                                ]}
                            >
                                {(fields, { add, remove }, { errors }) => (
                                    <>
                                        {fields.map(({ key, name, ...restField }, index) => (
                                            <Row key={key} gutter={16} style={{ marginBottom: 12, borderBottom: '1px solid #eee', paddingBottom: 12 }}>
                                                <Col span={8}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'user_id']}
                                                        rules={[{ required: true, message: 'Select User' }]}
                                                        style={{ margin: 0 }}
                                                    >
                                                        <Select placeholder="User Account" showSearch optionFilterProp="children">
                                                            {users
                                                                .filter(user => !["Admin", "Staff", "Advisor"].includes(user.role?.role || ""))
                                                                .map(user => (
                                                                    <Option key={user.ID} value={user.ID}>
                                                                        {user.firstname} {user.lastname}
                                                                    </Option>
                                                                ))}
                                                        </Select>
                                                    </Form.Item>
                                                </Col>
                                                <Col span={7}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'name']}
                                                        rules={[{ required: true, message: 'Real Name' }]}
                                                        style={{ margin: 0 }}
                                                    >
                                                        <Input placeholder="Real Name" />
                                                    </Form.Item>
                                                </Col>
                                                <Col span={7}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'student_card_id']}
                                                        rules={[
                                                            { required: true, message: 'Student ID' },
                                                            { pattern: /^B\d{7}$/, message: "Format: Bxxxxxxx" }
                                                        ]}
                                                        style={{ margin: 0 }}
                                                    >
                                                        <Input placeholder="Student ID" maxLength={8} />
                                                    </Form.Item>
                                                </Col>
                                                <Col span={2}>
                                                    <Button type="text" danger icon={<DeleteOutlined />} onClick={() => remove(name)} />
                                                </Col>
                                            </Row>
                                        ))}
                                        <Form.Item>
                                            <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                                                Add Member
                                            </Button>
                                        </Form.Item>
                                        <Form.ErrorList errors={errors} />
                                    </>
                                )}
                            </Form.List>
                        </>
                    )}

                    <Form.Item
                        name="established"
                        label="Established Date"
                        rules={[{ required: true, message: "Please select date" }]}
                    >
                        <DatePicker
                            style={{ width: '100%' }}
                            size="large"
                            renderExtraFooter={() => (
                                <Button size="small" type="link" onClick={() => form.setFieldsValue({ established: dayjs() })}>
                                    Select Today
                                </Button>
                            )}
                        />
                    </Form.Item>
                </Form>
            ),
        },
        {
            title: 'Confirm',
            content: (
                <div className="confirm-section">
                    <div className="confirm-item">
                        <div className="confirm-label">Club Name</div>
                        <div className="confirm-value">{formData.club_name}</div>
                    </div>
                    <div className="confirm-item">
                        <div className="confirm-label">Description</div>
                        <div className="confirm-value">{formData.description}</div>
                    </div>
                    <div className="confirm-item">
                        <div className="confirm-label">Type</div>
                        <div className="confirm-value">
                            {clubTypes.find(t => t.ID === formData.clubtype_id)?.name ||
                                (clubTypes.find(t => t.ID === formData.clubtype_id) as any)?.Name}
                        </div>
                    </div>
                    <div className="confirm-item">
                        <div className="confirm-label">Advisor</div>
                        <div className="confirm-value">
                            {users.find(u => u.ID === formData.advisor_id)?.firstname || (users.find(u => u.ID === formData.advisor_id) as any)?.FirstName}
                            {' '}
                            {users.find(u => u.ID === formData.advisor_id)?.lastname || (users.find(u => u.ID === formData.advisor_id) as any)?.LastName}
                        </div>
                    </div>
                    <div className="confirm-item">
                        <div className="confirm-label">Established</div>
                        <div className="confirm-value">{formData.established?.format('DD/MM/YYYY')}</div>
                    </div>
                </div>
            ),
        },
        {
            title: 'Success',
            content: (
                <Result
                    status="success"
                    title={editingId ? "Club Updated Successfully!" : "Club Created Successfully!"}
                    subTitle={`Club "${formData.club_name}" is now active.`}
                    extra={[
                        <Button type="primary" key="console" onClick={() => setIsWizardOpen(false)}>
                            Close
                        </Button>,
                        !editingId && <Button key="buy" onClick={handleCreate}>Create Another</Button>,
                    ]}
                />
            ),
        },
    ];

    const columns = [
        {
            title: "Club Name",
            dataIndex: "club_name",
            key: "club_name",
            filteredValue: [searchText],
            onFilter: (value: any, record: any) => {
                return String(record.club_name).toLowerCase().includes(value.toLowerCase());
            },
            render: (text: string) => <span style={{ fontWeight: 600, color: '#333' }}>{text}</span>
        },
        {
            title: "Type",
            key: "ClubType",
            render: (record: ClubInterface) => record.club_type?.name || "-",
        },
        {
            title: "Advisor",
            key: "Advisor",
            render: (record: ClubInterface) => record.advisor ?
                `${record.advisor.firstname} ${record.advisor.lastname} ` : "-",
        },
        {
            title: "Members",
            dataIndex: "member_count",
            key: "member_count",
            render: (count: number) => (
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <Progress percent={Math.min(count * 2, 100)} showInfo={false} size="small" strokeColor="#fd6f3b" style={{ width: 60, marginRight: 8 }} />
                    <span>{count}</span>
                </div>
            )
        },
        {
            title: "Action",
            key: "action",
            render: (_: any, record: ClubInterface) => (
                <Space size="small">
                    <Button
                        type="default"
                        size="small"
                        icon={<TeamOutlined />}
                        onClick={() => openMemberModal(record)}
                        style={{ borderColor: "#52c41a", color: "#52c41a" }}
                    >
                        Members
                    </Button>
                    <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                        style={{ color: '#1890ff' }}
                    />
                    <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => openDeleteModal(record)}
                    />
                </Space>
            ),
        },
    ];

    const memberColumns = [
        {
            title: "Full Name",
            key: "fullname",
            render: (record: ClubMemberInterface) => `${record.user?.firstname} ${record.user?.lastname}`
        },
        {
            title: "Email",
            key: "email",
            render: (record: ClubMemberInterface) => record.user?.email
        },
        {
            title: "Position",
            key: "position",
            render: (record: ClubMemberInterface) => (
                <Select
                    defaultValue={record.position || "Member"}
                    style={{ width: 140 }}
                    onChange={(value) => handleUpdatePosition(record.ID!, value, record.club_id!)}
                >
                    <Option value="Member">Member</Option>
                    <Option value="President">President</Option>
                    <Option value="Vice President">Vice President</Option>
                    <Option value="Secretary">Secretary</Option>
                    <Option value="Treasurer">Treasurer</Option>
                    <Option value="Committee">Committee</Option>
                </Select>
            )
        }
    ];

    // Calculate Stats
    const totalClubs = clubs.length;
    const totalMembers = clubs.reduce((acc, club) => acc + (club.member_count || 0), 0);
    const activeClubs = clubs.filter(c => c.status_id === 1).length; // Assuming 1 is active

    return (
        <div className="club-management-container">
            <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="club-management-header"
            >
                <div>
                    <Title level={2} style={{ margin: 0, color: "#333" }}>Dashboard</Title>
                    <Text type="secondary">Welcome back, {currentUser?.firstname || "Staff"}</Text>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ background: '#fff', padding: '8px 16px', borderRadius: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                        <ClockCircleOutlined style={{ marginRight: 8, color: '#fd6f3b' }} />
                        {dayjs().format('DD MMM, YYYY')}
                    </div>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#eee', overflow: 'hidden' }}>
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="avatar" width="100%" />
                    </div>
                </div>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
                className="stats-grid"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
            >
                <div className="glass-card">
                    <div className="stat-icon-container" style={{ background: 'rgba(253, 111, 59, 0.1)', color: '#fd6f3b' }}>
                        <TrophyOutlined />
                    </div>
                    <div className="stat-value">{totalClubs}</div>
                    <div className="stat-label">Total Clubs</div>
                </div>
                <div className="glass-card">
                    <div className="stat-icon-container" style={{ background: 'rgba(254, 192, 60, 0.1)', color: '#fec03c' }}>
                        <TeamOutlined />
                    </div>
                    <div className="stat-value">{totalMembers}</div>
                    <div className="stat-label">Active Members</div>
                </div>
                <div className="glass-card">
                    <div className="stat-icon-container" style={{ background: 'rgba(82, 196, 26, 0.1)', color: '#52c41a' }}>
                        <CheckCircleOutlined />
                    </div>
                    <div className="stat-value">{activeClubs}</div>
                    <div className="stat-label">Active Clubs</div>
                </div>
                <div className="glass-card">
                    <div className="stat-icon-container" style={{ background: 'rgba(24, 144, 255, 0.1)', color: '#1890ff' }}>
                        <RiseOutlined />
                    </div>
                    <div className="stat-value">+12%</div>
                    <div className="stat-label">Growth this Month</div>
                </div>
            </motion.div>

            <div className="dashboard-grid">
                {/* Main Table Section */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Title level={4} style={{ margin: 0 }}>All Clubs</Title>
                        <Input
                            placeholder="Search..."
                            prefix={<SearchOutlined />}
                            onChange={e => setSearchText(e.target.value)}
                            style={{ width: 250, borderRadius: '12px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
                        />
                    </div>
                    <Card className="club-table-card glass-card" bodyStyle={{ padding: 0 }}>
                        <Table
                            columns={columns}
                            dataSource={clubs}
                            rowKey="ID"
                            loading={loading}
                            pagination={{ pageSize: 8 }}
                        />
                    </Card>
                </motion.div>

                {/* Quick Actions Panel */}
                <motion.div
                    className="glass-card quick-actions-panel"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                >
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleCreate}
                        size="large"
                        className="primary-gradient-btn"
                        block
                        style={{ marginBottom: 24 }}
                    >
                        Create New Club
                    </Button>

                    {currentUser?.role?.role === "Admin" && (
                        <Button
                            type="default"
                            icon={<AppstoreOutlined />}
                            onClick={() => setIsClubTypeManagementOpen(true)}
                            size="large"
                            block
                            style={{ marginBottom: 24, borderColor: '#FD6F3B', color: '#FD6F3B' }}
                        >
                            Manage Club Types
                        </Button>
                    )}

                    <Title level={5} style={{ marginBottom: 16 }}>Quick Actions</Title>
                    <div className="action-list">
                        <div className="action-list-item">
                            <div className="action-icon"><UserOutlined /></div>
                            <div>Manage Advisors</div>
                        </div>
                        <div className="action-list-item">
                            <div className="action-icon"><TeamOutlined /></div>
                            <div>Member Requests</div>
                        </div>
                        <div className="action-list-item">
                            <div className="action-icon"><TrophyOutlined /></div>
                            <div>Club Events</div>
                        </div>
                        {currentUser?.role?.role === "Staff" && (
                            <div className="action-list-item" onClick={() => setIsRequestModalOpen(true)} style={{ cursor: 'pointer' }}>
                                <div className="action-icon"><EditOutlined /></div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                                    <span>Review Edit Requests</span>
                                    {editRequests.length > 0 && <Tag color="red">{editRequests.length}</Tag>}
                                </div>
                            </div>
                        )}
                    </div>

                    <Title level={5} style={{ marginTop: 24, marginBottom: 16 }}>Recent Activity</Title>

                    <div style={{ fontSize: 13, color: '#888' }}>
                        {recentActivities.slice(0, 5).map((activity) => (
                            <p key={activity.ID} style={{ marginBottom: 12, display: 'flex', alignItems: 'flex-start' }}>
                                <span style={{ marginRight: 6 }}>•</span>
                                <div>
                                    <div style={{ color: '#333' }}>
                                        <strong>{activity.user?.firstname} {activity.user?.lastname}</strong> <span style={{ color: '#888' }}>({activity.user?.role?.role || "User"})</span>
                                    </div>
                                    <div style={{ color: '#555' }}>
                                        {activity.action}: {activity.club?.club_name || "System"}
                                    </div>
                                    <div style={{ fontSize: 10, color: '#ccc', marginTop: 2 }}>
                                        {dayjs(activity.timestamp).fromNow()}
                                    </div>
                                </div>
                            </p>
                        ))}
                        {recentActivities.length === 0 && <p>No recent activity</p>}

                        {recentActivities.length > 5 && (
                            <Button type="link" onClick={() => setIsActivityModalOpen(true)} style={{ padding: 0, marginTop: 8 }}>
                                View All Activity
                            </Button>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* Create/Edit Wizard Modal */}
            <Modal
                title={null}
                open={isWizardOpen}
                footer={null}
                closable={false}
                className="centered-modal"
                width={800}
                style={{ top: 50 }}
            >
                <div className="wizard-container" style={{ padding: '40px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Title level={3} style={{
                            background: "linear-gradient(90deg, #FF6B6B 0%, #556270 100%)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            margin: 0
                        }}>
                            {editingId ? "Edit Club" : "Create New Club"}
                        </Title>
                        <Button onClick={() => setIsWizardOpen(false)} type="text">Close</Button>
                    </div>

                    <Steps current={currentStep} className="wizard-steps">
                        {steps.map(item => (
                            <Steps.Step key={item.title} title={item.title} />
                        ))}
                    </Steps>

                    <div className="wizard-content">
                        {steps[currentStep].content}
                    </div>

                    {currentStep < steps.length - 1 && (
                        <div className="wizard-footer">
                            {currentStep > 0 ? (
                                <Button style={{ margin: '0 8px' }} onClick={() => prev()} size="large">
                                    Previous
                                </Button>
                            ) : (
                                <div />
                            )}

                            {currentStep === steps.length - 2 ? (
                                <Button type="primary" onClick={handleFinish} size="large" className="primary-gradient-btn">
                                    {editingId ? "Update" : "Confirm & Create"}
                                </Button>
                            ) : (
                                <Button type="primary" onClick={() => next()} size="large">
                                    Next
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </Modal>

            {/* Advanced Secure Deletion Modal */}
            <Modal
                title={
                    <div style={{ display: 'flex', alignItems: 'center', color: '#ff4d4f' }}>
                        <ExclamationCircleOutlined style={{ marginRight: 8, fontSize: 24 }} />
                        <span>Security Check: Delete Club</span>
                    </div>
                }
                open={isDeleteModalOpen}
                onCancel={() => setIsDeleteModalOpen(false)}
                footer={[
                    <Button key="cancel" onClick={() => setIsDeleteModalOpen(false)}>
                        Cancel
                    </Button>,
                    <Button
                        key="delete"
                        type="primary"
                        danger
                        onClick={handleDelete}
                        disabled={!isDeleteEnabled()}
                    >
                        Delete
                    </Button>,
                ]}
                className="delete-modal"
                width={500}
            >
                <div style={{ padding: '16px 0' }}>
                    <p style={{ marginBottom: 16, color: '#666' }}>
                        To permanently delete <strong>"{deleteTarget?.club_name}"</strong>, please complete the security verification below.
                    </p>

                    <Form layout="vertical">
                        <Form.Item label={`1. Type Club Name: "${deleteTarget?.club_name}"`}>
                            <Input
                                placeholder="Club Name"
                                value={deleteClubNameInput}
                                onChange={(e) => setDeleteClubNameInput(e.target.value)}
                                status={deleteClubNameInput && deleteClubNameInput !== deleteTarget?.club_name ? "error" : ""}
                            />
                        </Form.Item>

                        <Form.Item label={`2. Type Your Name: "${currentUser?.firstname} ${currentUser?.lastname}"`}>
                            <Input
                                placeholder="Your Full Name"
                                value={staffNameInput}
                                onChange={(e) => setStaffNameInput(e.target.value)}
                                status={staffNameInput && staffNameInput !== `${currentUser?.firstname} ${currentUser?.lastname}` ? "error" : ""}
                            />
                        </Form.Item>

                        <Form.Item label={`3. Type Your STAFF ID: "${currentUser?.ID}"`}>
                            <Input
                                placeholder="Your Staff ID"
                                value={staffIdInput}
                                onChange={(e) => setStaffIdInput(e.target.value)}
                                status={staffIdInput && staffIdInput !== currentUser?.ID?.toString() ? "error" : ""}
                            />
                        </Form.Item>

                        <div style={{ background: '#f5f5f5', padding: '12px', borderRadius: '8px', textAlign: 'center', marginBottom: 16 }}>
                            <div style={{ fontSize: 24, fontWeight: 'bold', letterSpacing: 4, fontFamily: 'monospace', color: '#555' }}>
                                {generatedCaptcha}
                            </div>
                            <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>Security Code</div>
                        </div>

                        <Form.Item label="4. Enter Security Code">
                            <Input
                                placeholder="Enter code above"
                                value={captchaInput}
                                onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                            />
                        </Form.Item>
                    </Form>
                </div>
            </Modal>

            {/* Club Creation Requests List Modal */}
            <Modal
                title="Club Creation Requests"
                open={isClubRequestListOpen}
                onCancel={() => setIsClubRequestListOpen(false)}
                footer={null}
                width={900}
            >
                <List
                    itemLayout="vertical"
                    dataSource={clubRequests}
                    renderItem={(item: any) => (
                        <List.Item>
                            <Card
                                title={<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <Avatar src={item.leader?.profile || "https://api.dicebear.com/7.x/miniavs/svg?seed=1"} />
                                    <span>{item.club_name} <Tag color="blue">{item.club_type?.name}</Tag></span>
                                </div>}
                                style={{ width: '100%', borderRadius: 8, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
                                styles={{ body: { padding: '24px' } }}
                            >
                                <Descriptions column={2} bordered size="small">
                                    <Descriptions.Item label="Leader">{item.leader?.firstname} {item.leader?.lastname}</Descriptions.Item>
                                    <Descriptions.Item label="Advisor">{item.advisor ? `${item.advisor.firstname} ${item.advisor.lastname}` : <span style={{ color: 'red' }}>Not Selected</span>}</Descriptions.Item>
                                    <Descriptions.Item label="Email">{item.leader?.email}</Descriptions.Item>
                                    <Descriptions.Item label="Requested">{dayjs(item.created_at).format("DD/MM/YYYY HH:mm")}</Descriptions.Item>
                                    <Descriptions.Item label="Status"><Tag color={item.status === "Pending" ? "gold" : item.status === "Approved" ? "green" : "red"}>{item.status}</Tag></Descriptions.Item>
                                </Descriptions>

                                <Divider orientation="left">Description</Divider>
                                <div style={{ background: '#f9f9f9', padding: 12, borderRadius: 6, fontStyle: 'italic', color: '#555' }}>
                                    "{item.description}"
                                </div>

                                <Divider orientation="left">Initial Members ({item.members?.length || 0})</Divider>
                                <Table
                                    dataSource={item.members}
                                    rowKey="ID"
                                    pagination={false}
                                    size="small"
                                    columns={[
                                        { title: 'Name', key: 'name', render: (m: any) => m.name || `${m.user?.firstname} ${m.user?.lastname}` },
                                        { title: 'Student ID', key: 'studentid', render: (m: any) => m.student_card_id || "N/A" },
                                        { title: 'Position', dataIndex: 'position', key: 'position', render: (text) => <Tag color="cyan">{text}</Tag> },
                                        { title: 'Account Email', key: 'email', render: (m: any) => m.user?.email }
                                    ]}
                                />

                                <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                                    <Button danger onClick={() => {
                                        setRejectClubRequestID(item.ID);
                                        setRejectReason("");
                                        setIsRejectClubRequestModalOpen(true);
                                    }}>Reject</Button>
                                    <Button type="primary" onClick={() => handleApproveClubCreation(item.ID)}>Approve Request</Button>
                                </div>
                            </Card>
                        </List.Item>
                    )}
                />
            </Modal>

            {/* Reject Club Creation Modal */}
            <Modal
                title="Reject Club Creation Request"
                open={isRejectClubRequestModalOpen}
                onOk={handleRejectClubCreation}
                onCancel={() => setIsRejectClubRequestModalOpen(false)}
            >
                <p>Please enter the reason for rejection:</p>
                <TextArea
                    rows={4}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Reason..."
                />
            </Modal>

            <Modal
                title={`Manage Members - ${currentClubName}`}
                open={isMemberModalOpen}
                onCancel={() => setIsMemberModalOpen(false)}
                footer={null}
                width={800}
            >
                <Table
                    columns={memberColumns}
                    dataSource={currentClubMembers}
                    rowKey="ID"
                    loading={memberLoading}
                    pagination={{ pageSize: 5 }}
                />
            </Modal>

            {/* Activity Log Modal */}
            <Modal
                title={<Title level={4}>Activity Log History</Title>}
                open={isActivityModalOpen}
                onCancel={() => setIsActivityModalOpen(false)}
                footer={[
                    <Button key="close" onClick={() => setIsActivityModalOpen(false)}>Close</Button>
                ]}
                width={800}
            >
                <Table
                    dataSource={recentActivities}
                    rowKey="ID"
                    pagination={{ pageSize: 10 }}
                    columns={[
                        {
                            title: 'User',
                            key: 'user',
                            render: (record: ActivityLogInterface) => (
                                <span>{record.user?.firstname} {record.user?.lastname}</span>
                            )
                        },
                        {
                            title: 'Role',
                            key: 'role',
                            render: (record: ActivityLogInterface) => (
                                <Tag color="blue">{record.user?.role?.role}</Tag>
                            )
                        },
                        {
                            title: 'Action',
                            dataIndex: 'action',
                            key: 'action',
                        },
                        {
                            title: 'Description',
                            dataIndex: 'description',
                            key: 'description',
                        },
                        {
                            title: 'Date',
                            key: 'timestamp',
                            render: (record: ActivityLogInterface) => dayjs(record.timestamp).format('DD/MM/YYYY HH:mm')
                        }
                    ]}
                />
            </Modal>


            {/* Edit Requests Modal */}
            <Modal
                title="Club Edit Requests"
                open={isRequestModalOpen}
                onCancel={() => setIsRequestModalOpen(false)}
                footer={null}
                width={700}
            >
                <List
                    dataSource={editRequests}
                    renderItem={(item) => (
                        <List.Item
                            actions={[
                                <Button type="primary" onClick={() => handleApproveRequest(String(item.ID))}>Approve</Button>,
                                <Button danger onClick={() => {
                                    setRejectTargetId(String(item.ID));
                                    setIsRejectModalOpen(true);
                                }}>Reject</Button>
                            ]}
                        >
                            <List.Item.Meta
                                title={<Text strong>{item.club?.club_name}</Text>}
                                description={
                                    <div style={{ fontSize: '0.9rem' }}>
                                        <p><strong>Proposed Name:</strong> {item.club_name || "(Unchanged)"}</p>
                                        <p><strong>Proposed Description:</strong> {item.description || "(Unchanged)"}</p>
                                        <div style={{ marginTop: 12 }}>
                                            <p><strong>Logo Change:</strong></p>
                                            <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
                                                <div>
                                                    <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: 4 }}>Current</div>
                                                    {item.club?.logo ? (
                                                        <img src={`http://localhost:8000${item.club.logo}`} alt="Current" style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8, border: '1px solid #eee' }} />
                                                    ) : (
                                                        <div style={{ width: 100, height: 100, background: '#f0f0f0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc' }}>No Logo</div>
                                                    )}
                                                </div>
                                                <div style={{ alignSelf: 'center', color: '#999' }}>&rarr;</div>
                                                <div>
                                                    <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: 4 }}>Proposed</div>
                                                    {item.logo ? (
                                                        <img src={`http://localhost:8000${item.logo}`} alt="New" style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8, border: '1px solid #eee', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} />
                                                    ) : (
                                                        <div style={{ width: 100, height: 100, background: '#f9f9f9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc' }}>(Unchanged)</div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <p style={{ fontSize: '0.8rem', color: '#999' }}>Requested: {item.request_date}</p>
                                    </div>
                                }
                            />
                        </List.Item>
                    )}
                />
            </Modal>

            {/* Reject Reason Modal */}
            <Modal
                title="Reject Request"
                open={isRejectModalOpen}
                onCancel={() => setIsRejectModalOpen(false)}
                onOk={handleRejectRequest}
            >
                <Input.TextArea
                    placeholder="Reason for rejection..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    rows={4}
                />
            </Modal>
            {/* Club Type Management Modal */}
            <Modal
                title="Manage Club Types"
                open={isClubTypeManagementOpen}
                onCancel={() => setIsClubTypeManagementOpen(false)}
                footer={null}
                width={800}
            >
                <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => {
                        setEditingClubType(null);
                        typeForm.resetFields();
                        setIsClubTypeModalOpen(true);
                    }}>
                        Add New Type
                    </Button>
                </div>
                <Table
                    dataSource={clubTypes}
                    rowKey="ID"
                    columns={[
                        { title: "Name", dataIndex: "name", key: "name" },
                        {
                            title: "Action",
                            key: "action",
                            render: (_, record) => (
                                <Space>
                                    <Button type="text" icon={<EditOutlined />} onClick={() => {
                                        setEditingClubType(record);
                                        typeForm.setFieldsValue(record);
                                        setIsClubTypeModalOpen(true);
                                    }} />
                                    <Popconfirm title="Delete this type?" onConfirm={() => handleDeleteClubType(record.ID?.toString() || "")}>
                                        <Button type="text" danger icon={<DeleteOutlined />} />
                                    </Popconfirm>
                                </Space>
                            )
                        }
                    ]}
                />
            </Modal>

            {/* Add/Edit Club Type Modal */}
            <Modal
                title={editingClubType ? "Edit Club Type" : "Add Club Type"}
                open={isClubTypeModalOpen}
                onCancel={() => setIsClubTypeModalOpen(false)}
                onOk={() => typeForm.submit()}
            >
                <Form form={typeForm} onFinish={handleClubTypeSubmit} layout="vertical">
                    <Form.Item name="name" label="Type Name" rules={[{ required: true, message: "Please enter type name" }]}>
                        <Input />
                    </Form.Item>
                </Form>
            </Modal>
        </div >
    );
};

export default ClubManagement;
