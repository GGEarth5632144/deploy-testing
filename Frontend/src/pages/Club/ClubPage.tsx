import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Input, Select, Card, Row, Col, Popover, Tag, Typography, Button, message, Spin, Divider, Avatar } from "antd";
import { SearchOutlined, TeamOutlined, StarOutlined, AppstoreOutlined, CompassOutlined, PlusOutlined } from "@ant-design/icons";
import { motion } from "framer-motion";
import { GetClubs, GetUserClubs, Getuserbyemail } from "../../services/https";
import type { ClubInterface } from "../../Interface/Club";
import type { ClubMemberInterface } from "../../Interface/ClubMember";
import type { userinterface } from "../../Interface/User";
import "./ClubPage.css";

const { Title, Text } = Typography;
const { Option } = Select;

const ClubPage: React.FC = () => {
    const navigate = useNavigate();
    const [clubs, setClubs] = useState<ClubInterface[]>([]);
    const [myClubs, setMyClubs] = useState<ClubMemberInterface[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterCategory, setFilterCategory] = useState("All");

    const [currentUser, setCurrentUser] = useState<userinterface | null>(null);

    const fetchClubs = async () => {
        setLoading(true);
        const res = await GetClubs();
        if (res.status === 200) {
            setClubs(res.data.data);
        } else {
            message.error("Failed to fetch clubs");
        }

        // Fetch User and My Clubs
        const email = localStorage.getItem("email");
        if (email) {
            const userRes = await Getuserbyemail(email);
            if (userRes.status === 200 && userRes.data.ID) {
                setCurrentUser(userRes.data); // Set current user
                const myClubsRes = await GetUserClubs(String(userRes.data.ID));
                if (myClubsRes.status === 200 && myClubsRes.data.data) {
                    setMyClubs(myClubsRes.data.data);
                }
            }
        }

        setLoading(false);
    };

    useEffect(() => {
        fetchClubs();
    }, []);

    const filteredClubs = clubs.filter((club) => {
        const name = club.club_name || "";
        const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === "All" || club.club_type?.name === filterCategory;
        return matchesSearch && matchesCategory;
    });

    // Extract unique categories from loaded clubs
    const categories = ["All", ...Array.from(new Set(clubs.map((c) => c.club_type?.name).filter(Boolean)))];

    // Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
            },
        },
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 100,
            },
        },
    };

    const renderClubCard = (club: ClubInterface) => (
        <Col xs={24} sm={12} md={8} lg={6} key={club.ID}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                <Popover
                    content={
                        <div style={{ maxWidth: 250 }}>
                            <p><strong>Category:</strong> {club.club_type?.name || "General"}</p>
                            <p><strong>Advisor:</strong> {club.advisor ? `${club.advisor.firstname} ${club.advisor.lastname}` : "None"}</p>
                            <p><strong>Members:</strong> {club.member_count || 0}</p>
                            <p>{club.description}</p>
                        </div>
                    }
                    title={club.club_name}
                    trigger="hover"
                    placement="bottom"
                >
                    <Card
                        hoverable
                        cover={
                            <div style={{ height: 160, overflow: "hidden", position: 'relative', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {club.logo ? (
                                    <img
                                        alt={club.club_name}
                                        src={`http://localhost:8000${club.logo}`}
                                        style={{ width: "100%", height: "100%", objectFit: "cover", transition: 'transform 0.3s' }}
                                    />
                                ) : (
                                    <div style={{ fontSize: '48px', color: '#888', opacity: 0.3 }}>
                                        <AppstoreOutlined />
                                    </div>
                                )}
                                <div className="card-overlay" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)', display: 'flex', alignItems: 'flex-end', padding: '12px' }}>
                                    <Tag color={club.club_type?.name === "Sports" ? "red" : club.club_type?.name === "Academic" ? "blue" : "purple"}>{club.club_type?.name || "General"}</Tag>
                                </div>
                            </div>
                        }
                        className="club-card"
                        onClick={() => navigate(`/club/${club.ID}`)}
                        style={{ borderRadius: 16, overflow: "hidden", border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                        styles={{ body: { padding: '16px' } }}
                    >
                        <Title level={5} style={{ marginBottom: 8, fontSize: '1.1rem' }}>{club.club_name}</Title>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: '#888' }}>
                            <span style={{ fontSize: "13px" }}>
                                <TeamOutlined style={{ marginRight: 4 }} /> {club.member_count || 0} Members
                            </span>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: '#FD6F3B' }}>View Details &rarr;</span>
                        </div>
                    </Card>
                </Popover>
            </motion.div>
        </Col>
    );

    return (
        <div className="club-page-container">
            <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="club-header"
                style={{ marginBottom: 40 }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <div>
                        <Title level={2} style={{ color: "#333", margin: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
                            <CompassOutlined style={{ color: '#FD6F3B' }} /> Explore Clubs
                        </Title>
                        <Text type="secondary">Discover and join communities that match your interests.</Text>
                    </div>
                    {(!currentUser || !["Staff", "Admin"].includes(currentUser.role?.role || "")) && (
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            size="large"
                            className="primary-gradient-btn"
                            onClick={() => navigate("/club-request")}
                            style={{
                                background: "linear-gradient(135deg, #FF512F 0%, #DD2476 100%)",
                                border: "none",
                                boxShadow: "0 4px 15px rgba(221, 36, 118, 0.4)",
                                height: "50px",
                                padding: "0 30px",
                                fontSize: "16px",
                                fontWeight: "bold",
                                borderRadius: "25px",
                                transition: "all 0.3s ease"
                            }}
                        >
                            Request New Club
                        </Button>
                    )}
                </div>

                <div className="club-filters" style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <Input
                        placeholder="Search clubs..."
                        prefix={<SearchOutlined style={{ color: '#ccc' }} />}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ width: 300, borderRadius: "8px" }}
                        size="large"
                        allowClear
                    />
                    <Select
                        defaultValue="All"
                        style={{ width: 180 }}
                        onChange={(value) => setFilterCategory(value)}
                        size="large"
                    >
                        {categories.map((cat) => (
                            <Option key={cat} value={cat}>
                                {cat}
                            </Option>
                        ))}
                    </Select>
                </div>
            </motion.div >

            {
                loading ? (
                    <div style={{ textAlign: "center", marginTop: 100 }} >
                        <Spin size="large" />
                    </div >
                ) : (
                    <>
                        {/* MY CLUBS SECTION */}
                        {myClubs.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                style={{ marginBottom: 48 }}
                            >
                                <Title level={3} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                                    <StarOutlined style={{ color: '#FFC107' }} /> My Clubs
                                </Title>
                                <Row gutter={[24, 24]}>
                                    {myClubs.map((member) => (
                                        <Col xs={24} sm={12} md={8} lg={6} key={member.club?.ID}>
                                            <Card
                                                hoverable
                                                onClick={() => navigate(`/club/${member.club_id}`)}
                                                style={{
                                                    borderRadius: 16,
                                                    border: '2px solid #FD6F3B',
                                                    overflow: 'hidden',
                                                    background: 'linear-gradient(to right bottom, #fff, #fff5f0)'
                                                }}
                                                styles={{ body: { padding: '20px' } }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                                    <div style={{ width: 64, height: 64, borderRadius: 12, background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                                                        {member.club?.logo ? (
                                                            <img src={`http://localhost:8000${member.club.logo}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        ) : (
                                                            <StarOutlined style={{ fontSize: '24px', color: '#ccc' }} />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <Title level={5} style={{ margin: 0 }}>{member.club?.club_name}</Title>
                                                        <Tag color="brand" style={{ marginTop: 4 }}>{member.position}</Tag>
                                                    </div>
                                                </div>
                                            </Card>
                                        </Col>
                                    ))}
                                </Row>
                                <Divider />
                            </motion.div>
                        )}

                        {/* ALL CLUBS SECTION */}
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                        >
                            <Title level={3} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                                <AppstoreOutlined /> All Clubs
                            </Title>

                            {filteredClubs.length === 0 ? (
                                <div style={{ textAlign: "center", marginTop: 50, color: "#999", padding: '60px', background: '#f9f9f9', borderRadius: 20 }}>
                                    <TeamOutlined style={{ fontSize: 64, marginBottom: 24, opacity: 0.5 }} />
                                    <Title level={4} style={{ color: "#999" }}>No Clubs Found</Title>
                                    <p>Try adjusting your search criteria.</p>
                                </div>
                            ) : (
                                <Row gutter={[24, 24]}>
                                    {filteredClubs.map(renderClubCard)}
                                </Row>
                            )}
                        </motion.div>
                    </>
                )}
        </div >
    );
};

export default ClubPage;
