import React, { useEffect, useState } from "react";
import { Table, Tag, Modal, Form, Input, Select, DatePicker, Button, Typography, Row, Col, Tabs, Space } from "antd";
import type { userinterface } from "../../Interface/User";
import {
  GetuserAll,
  Updateuserbyid,
  Createuser,
  Deleteuserbyid,
  Getuserbyemail
} from "../../services/https";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import SuccessAnimation from "../../components/SuccessAnimation";
import { motion } from "framer-motion";
import {
  SearchOutlined,
  PlusOutlined,
  TeamOutlined,
  SolutionOutlined,
  SafetyCertificateOutlined,
  EditOutlined,
  DeleteOutlined,
  ClockCircleOutlined,
  CrownOutlined,
  IdcardOutlined
} from "@ant-design/icons";
import "./Usermanagement.css";

const { Title, Text } = Typography;

const Usermanagement: React.FC = () => {
  const [data, setData] = useState<userinterface[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isCreate, setIsCreate] = useState(false);
  const [open, setOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [showSuccessAnim, setShowSuccessAnim] = useState(false);
  const [modal, contextHolder] = Modal.useModal();
  const [loggedInUser, setLoggedInUser] = useState<userinterface | null>(null);
  const [currentTab, setCurrentTab] = useState("All");

  useEffect(() => {
    loadUsers();
    fetchCurrentUser();
  }, []);

  const fetchCurrentUser = async () => {
    const email = localStorage.getItem("email");
    if (email) {
      const res = await Getuserbyemail(email);
      if (res.status === 200) {
        setLoggedInUser(res.data);
      }
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await GetuserAll();
      if (res?.data) {
        const mapped = res.data.map((u: any) => ({
          ...u,
          id: u.id || u.ID,
        }));
        setData(mapped);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    const values = form.getFieldsValue();
    const payload = {
      username: values.username,
      firstname: values.firstname,
      lastname: values.lastname,
      email: values.email,
      password: values.password,
      age: Number(values.age),
      birthday: values.birthday
        ? dayjs(values.birthday).format("2006-01-02T00:00:00Z")
        : undefined,
      gender_id: Number(values.gender_id),
      role_id: Number(values.role_id),
    };

    setSaving(true);
    try {
      const res = await Createuser(payload);
      if (res?.status === 200 || res?.status === 201) {
        setShowSuccessAnim(true);
        setOpen(false);
        form.resetFields();
        setIsCreate(false);
        await loadUsers();
        setTimeout(() => {
          setShowSuccessAnim(false);
          toast.success("สร้างผู้ใช้งานสำเร็จ 🎉", { theme: "colored" });
        }, 1500);
      } else {
        toast.error("สร้างผู้ใช้ล้มเหลว ❌", { theme: "colored" });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const userId = currentUser?.id;
    if (!userId) return;

    setSaving(true);
    try {
      const res = await Deleteuserbyid(String(userId));
      if (res?.status === 200 || res?.status === 201) {
        setShowSuccessAnim(true);
        setOpen(false);
        form.resetFields();
        setIsCreate(false);
        await loadUsers();
        setTimeout(() => {
          setShowSuccessAnim(false);
          toast.success("ลบผู้ใช้งานสำเร็จ 🗑️", { theme: "colored" });
        }, 1500);
      } else {
        toast.error("ลบผู้ใช้งานล้มเหลว ❌", { theme: "colored" });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    const values = form.getFieldsValue();
    const userId = currentUser?.id;
    if (!userId) return;

    const payload = {
      username: values.username,
      firstname: values.firstname,
      lastname: values.lastname,
      email: values.email,
      age: Number(values.age),
      birthday: values.birthday
        ? dayjs(values.birthday).format("2006-01-02T00:00:00Z")
        : undefined,
      gender_id: Number(values.gender_id),
      role_id: Number(values.role_id),
    };

    setSaving(true);
    try {
      const res = await Updateuserbyid(String(userId), payload);
      if (res?.status === 200) {
        setShowSuccessAnim(true);
        setOpen(false);
        form.resetFields();
        loadUsers();
        setTimeout(() => {
          setShowSuccessAnim(false);
          toast.success("อัปเดตข้อมูลสำเร็จ 🎉", { theme: "colored" });
        }, 1500);
      } else {
        toast.error("อัปเดตไม่สำเร็จ ❌", { theme: "colored" });
      }
    } catch (err) {
      toast.error("เกิดข้อผิดพลาด ⚠️", { theme: "colored" });
    } finally {
      setSaving(false);
    }
  };

  const onRowClick = (record: any) => {
    const fixed = { ...record, id: record.id || record.ID };
    setCurrentUser(fixed);
    form.setFieldsValue({
      username: fixed.username,
      firstname: fixed.firstname,
      lastname: fixed.lastname,
      email: fixed.email,
      age: fixed.age,
      birthday: fixed.birthday ? dayjs(fixed.birthday) : undefined,
      gender_id: fixed.gender_id,
      role_id: fixed.role_id,
    });
    setOpen(true);
  };

  // Helper for case-insensitive role check
  const checkRole = (userRole: string | undefined, targetRole: string) => {
    return userRole?.toLowerCase() === targetRole.toLowerCase();
  };

  // Filter Data
  const filteredData = data.filter((item) => {
    const t = searchText.toLowerCase();
    const searchMatch = (
      item.username?.toLowerCase().includes(t) ||
      item.firstname?.toLowerCase().includes(t) ||
      item.lastname?.toLowerCase().includes(t) ||
      item.email?.toLowerCase().includes(t) ||
      (item.role?.role && item.role.role.toLowerCase().includes(t)) ||
      (item.gender?.gender && item.gender.gender.toLowerCase().includes(t))
    );

    const roleMatch = currentTab === "All" || checkRole(item.role?.role, currentTab);
    return searchMatch && roleMatch;
  });

  // Calculate Stats
  const countStats = (role: string) => data.filter(u => checkRole(u.role?.role, role)).length;
  const totalUsers = data.length;
  const adminCount = countStats("Admin");
  const staffCount = countStats("Staff");
  const userCount = countStats("User");
  const clubAdminCount = countStats("ClubAdmin"); // Handles Clubadmin too due to checkRole
  const clubMemberCount = countStats("ClubMember");

  const columns = [
    {
      title: "Username",
      dataIndex: "username",
      render: (text: string) => <span style={{ fontWeight: 600, color: '#333' }}>{text}</span>
    },
    { title: "ชื่อ", dataIndex: "firstname" },
    { title: "นามสกุล", dataIndex: "lastname" },
    { title: "อีเมล", dataIndex: "email" },
    { title: "อายุ", dataIndex: "age" },
    {
      title: "เพศ",
      dataIndex: "gender",
      render: (g: any) => g?.gender || "-",
    },
    {
      title: "Role",
      dataIndex: "role",
      render: (r: any) => {
        let color = "default";
        const roleLower = r?.role?.toLowerCase();

        if (roleLower === "admin") color = "geekblue";
        else if (roleLower === "staff") color = "green";
        else if (roleLower === "user") color = "volcano";
        else if (roleLower === "clubadmin") color = "purple";
        else if (roleLower === "clubmember") color = "cyan";

        return <Tag color={color} style={{ borderRadius: '12px', padding: '0 10px', textTransform: 'capitalize' }}>{r?.role || "User"}</Tag>;
      },
    },
    {
      title: "Action",
      key: "action",
      render: (_: any, record: any) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={(e) => { e.stopPropagation(); onRowClick(record); }}
            style={{ color: '#1890ff' }}
          />
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              setCurrentUser(record);
              modal.confirm({
                title: "ต้องการลบผู้ใช้งานนี้หรือไม่?",
                content: "การลบไม่สามารถกู้คืนได้",
                okText: "ลบผู้ใช้งาน",
                cancelText: "ยกเลิก",
                okButtonProps: { danger: true },
                onOk: () => handleDelete(),
              });
            }}
          />
        </Space>
      ),
    },
  ];

  return (
    <div className="user-management-container">
      {contextHolder}

      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="user-management-header"
      >
        <div>
          <Title level={2} style={{ margin: 0, color: "#333" }}>User Management</Title>
          <Text type="secondary">Manage system access and user roles</Text>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: '#fff', padding: '8px 16px', borderRadius: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <ClockCircleOutlined style={{ marginRight: 8, color: '#1677ff' }} />
            {dayjs().format('DD MMM, YYYY')}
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
          <div className="stat-icon-container" style={{ background: 'rgba(22, 119, 255, 0.1)', color: '#1677ff' }}>
            <TeamOutlined />
          </div>
          <div className="stat-value">{totalUsers}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="glass-card">
          <div className="stat-icon-container" style={{ background: 'rgba(46, 204, 113, 0.1)', color: '#2ecc71' }}>
            <SafetyCertificateOutlined />
          </div>
          <div className="stat-value">{adminCount}</div>
          <div className="stat-label">Admins</div>
        </div>
        <div className="glass-card">
          <div className="stat-icon-container" style={{ background: 'rgba(253, 111, 59, 0.1)', color: '#fd6f3b' }}>
            <SolutionOutlined />
          </div>
          <div className="stat-value">{staffCount}</div>
          <div className="stat-label">Staff</div>
        </div>
        <div className="glass-card">
          <div className="stat-icon-container" style={{ background: 'rgba(155, 89, 182, 0.1)', color: '#9b59b6' }}>
            <CrownOutlined />
          </div>
          <div className="stat-value">{clubAdminCount}</div>
          <div className="stat-label">Club Admins</div>
        </div>
        <div className="glass-card">
          <div className="stat-icon-container" style={{ background: 'rgba(26, 188, 156, 0.1)', color: '#1abc9c' }}>
            <IdcardOutlined />
          </div>
          <div className="stat-value">{clubMemberCount}</div>
          <div className="stat-label">Club Members</div>
        </div>
      </motion.div>

      {/* Main Content */}
      <motion.div
        className="user-table-card glass-card"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>

          {/* Tabs & Search */}
          <div style={{ flex: 1, minWidth: '300px' }}>
            <Tabs
              activeKey={currentTab}
              onChange={setCurrentTab}
              items={[
                { label: `All (${totalUsers})`, key: "All" },
                { label: `Admins (${adminCount})`, key: "Admin" },
                { label: `Staff (${staffCount})`, key: "Staff" },
                { label: `Users (${userCount})`, key: "User" },
                { label: `Club Admin (${clubAdminCount})`, key: "ClubAdmin" },
                { label: `Club Member (${clubMemberCount})`, key: "ClubMember" },
              ]}
              type="card"
            />
          </div>

          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: -16 }}> {/* Adjust alignment */}
            <Input
              placeholder="Search users..."
              prefix={<SearchOutlined style={{ color: '#ccc' }} />}
              style={{ width: 250, borderRadius: '8px', height: 40 }}
              allowClear
              onChange={(e) => setSearchText(e.target.value.toLowerCase())}
            />
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setIsCreate(true);
                setCurrentUser(null);
                form.resetFields();
                setOpen(true);
              }}
              className="primary-gradient-btn"
            >
              Add User
            </Button>
          </div>
        </div>

        <Table
          dataSource={filteredData}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 8, showSizeChanger: true }}
          onRow={(record) => ({
            onClick: () => onRowClick(record),
            style: { cursor: "pointer" },
          })}
        />
      </motion.div>

      <Modal
        open={open}
        closable={false}
        className="centered-modal"
        width={600}
        forceRender
        title={null}
        footer={null}
      >
        <div style={{ padding: '32px' }}>
          <Title level={3} style={{ marginBottom: 24, textAlign: 'center' }}>
            {isCreate ? "Create New User" : "Edit User Profile"}
          </Title>

          <Form form={form} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="Username" name="username" rules={[{ required: true }]}>
                  <Input placeholder="Enter username" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email' }]}>
                  <Input disabled={!isCreate} placeholder="email@example.com" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="First Name" name="firstname" rules={[{ required: true }]}>
                  <Input placeholder="First Name" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Last Name" name="lastname" rules={[{ required: true }]}>
                  <Input placeholder="Last Name" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="Age" name="age">
                  <Input type="number" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Gender" name="gender_id">
                  <Select options={[{ value: 1, label: "Male" }, { value: 2, label: "Female" }]} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Birthday" name="birthday">
                  <DatePicker style={{ width: "100%" }} />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item label="Role" name="role_id" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 1, label: "Staff" },
                  { value: 2, label: "User" },
                  { value: 3, label: "Admin" },
                  { value: 4, label: "Club Member" },
                  { value: 5, label: "Club Admin" },
                ]}
              />
            </Form.Item>

            {isCreate && (
              <Form.Item
                label="Password"
                name="password"
                rules={[{ required: true, message: "Please enter password" }]}
              >
                <Input.Password placeholder="Set secure password" />
              </Form.Item>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
              <Button onClick={() => setOpen(false)} style={{ borderRadius: '8px' }}>
                Cancel
              </Button>
              <Button
                type="primary"
                onClick={isCreate ? handleCreate : handleUpdate}
                loading={saving}
                className="primary-gradient-btn"
                style={{ height: '32px' }}
              >
                {isCreate ? "Create User" : "Save Changes"}
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {showSuccessAnim && <SuccessAnimation />}
    </div>
  );
};

export default Usermanagement;
