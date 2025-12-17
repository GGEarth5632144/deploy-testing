import React, { useState, useEffect } from "react";
import { Form, Input, Button, Select, message, Upload, Card, Row, Col, Typography, Steps, Divider, Alert } from "antd";
import { UploadOutlined, TeamOutlined, CloudUploadOutlined, InfoCircleOutlined, CheckCircleOutlined } from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import { CreateClubRequest, GetClubTypes, GetuserAll, Getuserbyemail, GetMyClubRequests, UploadImage, GetClubs } from "../../services/https";
import type { ClubTypeInterface } from "../../Interface/ClubType";
import type { userinterface } from "../../Interface/User";

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

// Sub-component for individual member row to handle "useWatch" hook correctly
// Sub-component for individual member row to handle "useWatch" hook correctly
const MemberSelectRow = ({ name, restField, index, users, currentUser, positions, form }: any) => {
    const selectedMembers = Form.useWatch("members", form) || [];

    return (
        <div style={{ marginBottom: 16, padding: 16, background: '#fafafa', borderRadius: 8, border: '1px solid #f0f0f0' }}>
            <div style={{ marginBottom: 8, fontWeight: 600, color: '#666' }}>Member {index + 2}</div>
            <Row gutter={[16, 16]}>
                <Col span={8}>
                    <Form.Item
                        {...restField}
                        name={[name, 'user_id']}
                        rules={[{ required: true, message: 'Select member account' }]}
                        style={{ margin: 0 }}
                    >
                        <Select placeholder="Select Member Account" showSearch optionFilterProp="children" size="large">
                            {users
                                .filter((u: any) => {
                                    if (u.ID === currentUser?.ID) return false;
                                    if (["Admin", "Staff", "Advisor"].includes(u.role?.role || "")) return false;

                                    // Check if selected in other (dynamic) fields
                                    const isSelected = selectedMembers.some((m: any, idx: number) => {
                                        return m?.user_id === u.ID && idx !== index;
                                    });
                                    return !isSelected;
                                })
                                .map((u: any) => (
                                    <Option key={u.ID} value={u.ID}>{u.firstname} {u.lastname} ({u.email})</Option>
                                ))}
                        </Select>
                    </Form.Item>
                </Col>
                <Col span={8}>
                    <Form.Item
                        {...restField}
                        name={[name, 'name']}
                        rules={[{ required: true, message: 'Full Name' }]}
                        style={{ margin: 0 }}
                    >
                        <Input placeholder="Full Name (Real Name)" size="large" />
                    </Form.Item>
                </Col>
                <Col span={8}>
                    <Form.Item
                        {...restField}
                        name={[name, 'student_card_id']}
                        rules={[
                            { required: true, message: 'Student ID' },
                            { pattern: /^B\d{7}$/, message: "Student ID must be B followed by 7 digits" }
                        ]}
                        style={{ margin: 0 }}
                    >
                        <Input placeholder="Student ID" size="large" maxLength={8} />
                    </Form.Item>
                </Col>
                <Col span={12}>
                    <Form.Item
                        {...restField}
                        name={[name, 'position']}
                        rules={[{ required: true, message: 'Position' }]}
                        style={{ margin: 0 }}
                    >
                        <Select placeholder="Position" size="large">
                            {positions.filter((p: string) => p !== "President").map((p: string) => <Option key={p} value={p}>{p}</Option>)}
                        </Select>
                    </Form.Item>
                </Col>
            </Row>
        </div>
    );
};

const ClubRequestForm: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [form] = Form.useForm();
    const [clubTypes, setClubTypes] = useState<ClubTypeInterface[]>([]);
    const [users, setUsers] = useState<userinterface[]>([]);
    const [existingClubs, setExistingClubs] = useState<any[]>([]);
    const [currentUser, setCurrentUser] = useState<userinterface | null>(null);
    const [loading, setLoading] = useState(false);

    const positions = ["President", "Vice President", "Secretary", "Treasurer", "Member"];

    useEffect(() => {
        fetchData();
        fetchCurrentUser();
    }, []);

    const fetchData = async () => {
        const typesRes = await GetClubTypes();
        if (typesRes.status === 200) {
            setClubTypes(typesRes.data.data || []);
        }
        const usersRes = await GetuserAll();
        if (usersRes.status === 200) {
            setUsers(Array.isArray(usersRes.data) ? usersRes.data : usersRes.data.data || []);
        }
        const clubsRes = await GetClubs();
        if (clubsRes.status === 200) {
            setExistingClubs(clubsRes.data.data || []);
        }
    };

    const fetchCurrentUser = async () => {
        const email = localStorage.getItem("email");
        if (email) {
            const res = await Getuserbyemail(email);
            if (res.status === 200) {
                setCurrentUser(res.data);
                checkExistingRequests(res.data.ID);
            }
        }
    };

    const checkExistingRequests = async (userId: string) => {
        // Check for "force" flag from navigation (e.g. from "Submit New Request" button)
        // We need to cast location.state to any to access custom properties
        const locationState = location.state as any;
        if (locationState?.force) {
            return; // Allow access if explicitly forced
        }

        const res = await GetMyClubRequests(userId.toString());
        if (res.status === 200 && res.data.data && res.data.data.length > 0) {
            // Sort to find the latest request
            const sorted = (res.data.data || []).sort((a: any, b: any) => new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime());
            const latestReq = sorted[0];

            // Block access if there is ANY existing request that hasn't been explicitly bypassed or acknowledged
            // The user must go to the status page to view the result or acknowledge rejection
            const acknowledgedId = localStorage.getItem("acknowledgedRequest");

            if (latestReq) {
                // If it's a new unacknowledged request (ID doesn't match stored ID), redirect
                if (String(latestReq.ID) !== acknowledgedId) {
                    navigate("/my-club-requests");
                }
                // If ID matches (acknowledged), we allow them to stay on the form to create a NEW request
            }
        }
    };

    const handleCreate = async (values: any) => {
        if (!currentUser) return;

        // Check if unique members are selected
        const selectedUserIds = values.members.map((m: any) => m.user_id);
        const uniqueUserIds = new Set(selectedUserIds);
        // We expect 4 selected members (plus leader = 5)
        if (uniqueUserIds.size !== 4) {
            message.error("Please select 4 unique additional members.");
            return;
        }

        const payload = {
            club_name: values.club_name,
            description: values.description,
            logo: values.logo,
            club_type_id: values.club_type_id,
            leader_id: currentUser.ID,
            advisor_id: values.advisor_id,
            members: [
                {
                    user_id: currentUser.ID,
                    position: "President",
                    name: values.leader_name,
                    student_card_id: values.leader_student_id
                },
                ...values.members.map((m: any) => ({
                    user_id: m.user_id,
                    position: m.position,
                    name: m.name,
                    student_card_id: m.student_card_id
                }))
            ]
        };

        const res = await CreateClubRequest(payload);
        if (res.status === 201 || res.status === 200) {
            message.success("Club request submitted successfully!");
            navigate("/my-club-requests"); // Or dashboard
        } else {
            message.error(res.data.error || "Failed to submit request");
        }
        setLoading(false);
    };


    return (
        <div style={{ padding: "40px 20px", maxWidth: "1000px", margin: "0 auto", fontFamily: "'Inter', sans-serif" }}>
            <div style={{ marginBottom: 40, textAlign: 'center' }}>
                <Title level={2} style={{
                    background: "linear-gradient(90deg, #FF6B6B 0%, #556270 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    fontSize: "36px",
                    marginBottom: "16px"
                }}>
                    Launch Your Club
                </Title>
                <Paragraph type="secondary" style={{ fontSize: "16px" }}>
                    Assemble your team, define your vision, and start your journey.
                </Paragraph>
            </div>

            <Card bordered={false} style={{ boxShadow: "0 10px 40px rgba(0,0,0,0.08)", borderRadius: "20px", overflow: "hidden" }}>
                <div style={{ padding: "0 20px" }}>
                    <Steps current={0} items={[
                        { title: 'Fill Request', icon: <TeamOutlined /> },
                        { title: 'Admin Review', icon: <InfoCircleOutlined /> },
                        { title: 'Membership', icon: <CheckCircleOutlined /> }
                    ]} style={{ marginBottom: 40 }} />
                </div>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleCreate}
                    scrollToFirstError
                >
                    <Form.Item
                        name="club_name"
                        label="Club Name"
                        rules={[
                            { required: true, message: "Please enter club name" },
                            {
                                validator: async (_, value) => {
                                    if (value && existingClubs.some((c: any) => c.club_name.toLowerCase() === value.toLowerCase())) {
                                        return Promise.reject(new Error("Club name already exists"));
                                    }
                                }
                            }
                        ]}
                    >
                        <Input placeholder="e.g. Photography Club" size="large" />
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="Description"
                        rules={[{ required: true, message: "Please provide a description" }]}
                    >
                        <TextArea rows={4} placeholder="What is this club about?" />
                    </Form.Item>

                    <Form.Item
                        label="Club Logo"
                        name="logo"
                        rules={[{ required: true, message: "Please upload a club logo" }]}
                    >
                        <Upload
                            name="logo"
                            listType="picture"
                            maxCount={1}
                            customRequest={async ({ file, onSuccess, onError }) => {
                                const res = await UploadImage(file as File);
                                if (res.status === 200) {
                                    form.setFieldsValue({ logo: res.data.url });
                                    message.success("Image uploaded successfully");
                                    if (onSuccess) onSuccess("ok");
                                } else {
                                    message.error("Upload failed");
                                    if (onError) onError(new Error("Upload failed"));
                                }
                            }}
                        >
                            <Button icon={<UploadOutlined />}>Click to Upload Logo</Button>
                        </Upload>
                        <Form.Item name="logo" noStyle>
                            <Input type="hidden" />
                        </Form.Item>
                    </Form.Item>

                    <Form.Item
                        name="club_type_id"
                        label="Club Type"
                        rules={[{ required: true, message: "Please select a club type" }]}
                    >
                        <Select placeholder="Select type" size="large">
                            {clubTypes.map(t => (
                                <Option key={t.ID} value={t.ID}>{t.name}</Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="advisor_id"
                        label="Club Advisor (Staff)"
                        rules={[{ required: true, message: "Please select an advisor" }]}
                    >
                        <Select placeholder="Select Advisor" size="large" showSearch optionFilterProp="children">
                            {users
                                .filter(u => u.role?.role === "Staff")
                                .map(u => (
                                    <Option key={u.ID} value={u.ID}>{u.firstname} {u.lastname} ({u.email})</Option>
                                ))}
                        </Select>
                    </Form.Item>

                    <Divider orientation="left">Initial Members Team (Exactly 5)</Divider>
                    <Alert message="Please enter Real Name and Student ID for all members." type="info" showIcon style={{ marginBottom: 20 }} />

                    {/* Leader Row */}
                    <div style={{ marginBottom: 16, padding: 16, background: '#e6f7ff', borderRadius: 8, border: '1px solid #91d5ff' }}>
                        <div style={{ marginBottom: 8, fontWeight: 600, color: '#096dd9' }}>1. Leader (You)</div>
                        <Row gutter={[16, 16]}>
                            <Col span={8}>
                                <Input value={`${currentUser?.firstname} ${currentUser?.lastname} (${currentUser?.email})`} disabled style={{ color: '#333' }} />
                            </Col>
                            <Col span={8}>
                                <Form.Item
                                    name="leader_name"
                                    initialValue={`${currentUser?.firstname} ${currentUser?.lastname}`}
                                    rules={[{ required: true, message: "Enter your real name" }]}
                                    style={{ margin: 0 }}
                                >
                                    <Input placeholder="Your Real Name" size="large" />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item
                                    name="leader_student_id"
                                    rules={[
                                        { required: true, message: "Enter your Student ID" },
                                        { pattern: /^B\d{7}$/, message: "Student ID must comprise 'B' followed by 7 digits" }
                                    ]}
                                    style={{ margin: 0 }}
                                >
                                    <Input placeholder="Your Student ID" size="large" maxLength={8} />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Select value="President" disabled size="large">
                                    <Option value="President">President</Option>
                                </Select>
                            </Col>
                        </Row>
                    </div>

                    {/* Dynamic Members (4 Remaining) */}
                    <Form.List
                        name="members"
                        initialValue={[{ position: "Vice President" }, { position: "Secretary" }, { position: "Treasurer" }, { position: "Committee" }]}
                    >
                        {(fields, { }, { errors }) => (
                            <>
                                {fields.map(({ key, name, ...restField }, index) => (
                                    <MemberSelectRow
                                        key={key}
                                        name={name}
                                        restField={restField}
                                        index={index}
                                        users={users}
                                        currentUser={currentUser}
                                        positions={positions}
                                        form={form}
                                    />
                                ))}
                                <Form.ErrorList errors={errors} />
                            </>
                        )}
                    </Form.List>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" size="large" block loading={loading} className="primary-gradient-btn">
                            Submit Request
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div >
    );
};

export default ClubRequestForm;
