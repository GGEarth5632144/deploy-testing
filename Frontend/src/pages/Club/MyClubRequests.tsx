import React, { useState, useEffect } from "react";
import { Tag, Typography, Card, Spin, Button, Steps, Result, Divider, Avatar, Descriptions } from "antd";
import { ArrowLeftOutlined, TeamOutlined, InfoCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, SolutionOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { GetMyClubRequests, Getuserbyemail } from "../../services/https";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { motion } from "framer-motion";

dayjs.extend(relativeTime);

const { Title, Text, Paragraph } = Typography;

const MyClubRequests: React.FC = () => {
    const navigate = useNavigate();
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        fetchMyRequests();
    }, []);

    const fetchMyRequests = async () => {
        setLoading(true);
        const email = localStorage.getItem("email");
        if (email) {
            const userRes = await Getuserbyemail(email);
            if (userRes.status === 200 && userRes.data.ID) {
                const res = await GetMyClubRequests(String(userRes.data.ID));
                if (res.status === 200) {
                    // Sort by newest first
                    const sorted = (res.data.data || []).sort((a: any, b: any) => new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime());
                    setRequests(sorted);
                }
            }
        }
        setLoading(false);
    };

    const getStepStatus = (requestStatus: string) => {
        if (requestStatus === "Approved") return "finish";
        if (requestStatus === "Rejected") return "error";
        return "process";
    };

    const getCurrentStep = (requestStatus: string) => {
        if (requestStatus === "Pending") return 1;
        return 2;
    };

    return (
        <div style={{ padding: "40px 20px", maxWidth: "900px", margin: "0 auto", minHeight: "80vh" }}>
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Button
                    type="text"
                    icon={<ArrowLeftOutlined />}
                    onClick={() => navigate("/club")}
                    style={{ marginBottom: 24, fontSize: '16px' }}
                >
                    Back to Clubs
                </Button>

                <Title level={2} style={{ marginBottom: 32, textAlign: 'center', background: 'linear-gradient(90deg, #fd6f3b, #fec03c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Tracking Your Club Request
                </Title>
            </motion.div>

            {loading ? (
                <div style={{ textAlign: "center", padding: "60px" }}><Spin size="large" /></div>
            ) : requests.length === 0 ? (
                <Result
                    status="info"
                    title="No Requests Found"
                    subTitle="You haven't submitted any club creation requests yet."
                    extra={<Button type="primary" onClick={() => navigate("/club-request")}>Start a Request</Button>}
                />
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                    {/* Show only the latest request */}
                    {[requests[0]].map((req) => (
                        <motion.div
                            key={req.ID}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card"
                            style={{
                                background: '#fff',
                                borderRadius: 16,
                                padding: 32,
                                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                border: '1px solid rgba(0,0,0,0.05)'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                                <div>
                                    <Title level={4} style={{ margin: 0 }}>{req.club_name}</Title>
                                    <Text type="secondary">{req.club_type?.name} • Requested {dayjs(req.CreatedAt).fromNow()}</Text>
                                </div>
                                <Tag color={req.status === "Pending" ? "gold" : req.status === "Approved" ? "green" : "red"} style={{ fontSize: 14, padding: '4px 12px' }}>
                                    {req.status?.toUpperCase()}
                                </Tag>
                            </div>

                            <Steps
                                current={getCurrentStep(req.status)}
                                status={getStepStatus(req.status)}
                                items={[
                                    { title: 'Request Submitted', icon: <SolutionOutlined /> },
                                    { title: 'Under Review', icon: <TeamOutlined /> },
                                    { title: req.status === 'Approved' ? 'Approved' : req.status === 'Rejected' ? 'Rejected' : 'Result', icon: req.status === 'Rejected' ? <CloseCircleOutlined /> : <CheckCircleOutlined /> }
                                ]}
                                style={{ marginBottom: 32 }}
                            />

                            {req.status === "Pending" && (
                                <div style={{ background: '#fffbe6', border: '1px solid #ffe58f', padding: 16, borderRadius: 8, textAlign: 'center' }}>
                                    <InfoCircleOutlined style={{ color: '#faad14', fontSize: 20, marginBottom: 8 }} />
                                    <Paragraph style={{ margin: 0 }}>
                                        Your request is currently being reviewed by the Student Association. <br />This process usually takes 1-3 business days.
                                    </Paragraph>
                                </div>
                            )}

                            {req.status === "Approved" && (
                                <Result
                                    status="success"
                                    title="Congratulations! Your Club is Approved!"
                                    subTitle="You can now access your club page and start managing your activities."
                                    extra={[
                                        <Button type="primary" size="large" key="console" onClick={() => {
                                            localStorage.setItem("acknowledgedRequest", String(req.ID));
                                            navigate(req.created_club_id ? `/club/${req.created_club_id}` : "/club");
                                        }} className="primary-gradient-btn">
                                            Go to New Club Page
                                        </Button>,
                                        <Button key="back" size="large" onClick={() => {
                                            localStorage.setItem("acknowledgedRequest", String(req.ID));
                                            navigate("/club");
                                        }}>
                                            Back to All Clubs
                                        </Button>
                                    ]}
                                />
                            )}

                            {req.status === "Rejected" && (
                                <div style={{ background: '#fff1f0', border: '1px solid #ffa39e', padding: 24, borderRadius: 12, textAlign: 'center' }}>
                                    <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 32, marginBottom: 12 }} />
                                    <Title level={4} style={{ color: '#ff4d4f', margin: 0 }}>Request Rejected</Title>
                                    <Divider />
                                    <Text type="secondary">Reason from Admin:</Text>
                                    <Paragraph style={{ fontSize: 18, fontWeight: 500, marginTop: 8 }}>
                                        "{req.admin_reason || "No specific reason provided."}"
                                    </Paragraph>
                                    <Button type="primary" onClick={() => navigate("/club-request", { state: { force: true } })} style={{ marginTop: 16 }} danger>
                                        Acknowledge & Submit New Request
                                    </Button>
                                    <div style={{ marginTop: 8 }}>
                                        <Button type="text" onClick={() => {
                                            localStorage.setItem("acknowledgedRequest", String(req.ID));
                                            navigate("/club");
                                        }}>
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Toggle Details Verification */}
                            <Divider orientation="left" style={{ fontSize: 12, color: '#999' }}>Request Details</Divider>
                            <Descriptions column={{ xs: 1, sm: 2 }} size="small" bordered>
                                <Descriptions.Item label="Advisor">{req.advisor ? `${req.advisor.firstname} ${req.advisor.lastname}` : "-"}</Descriptions.Item>
                                <Descriptions.Item label="Members Count">{req.members?.length || 5}</Descriptions.Item>
                                <Descriptions.Item label="Description" span={2}>{req.description}</Descriptions.Item>
                            </Descriptions>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyClubRequests;
