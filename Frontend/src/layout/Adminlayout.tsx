// === Userlayout.tsx (ดีไซน์ FullLayout + ฟีเจอร์เดิม) ===
import React, { useEffect, useState } from "react";
import {
  HomeOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
  TeamOutlined,
  FileTextOutlined,
  FileDoneOutlined,
  MessageOutlined,
  DollarOutlined,
} from "@ant-design/icons";
import { Layout, Menu, Avatar, Dropdown, message } from "antd";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import sutFull from "../picture/SUT_logo_h_en_wh.png";
import sutSmall from "../picture/SUT_logo_white.png";
import type { userinterface } from "../Interface/User";
import { Getuserbyemail } from "../services/https";
import { toast } from "react-toastify";
import cuteLogo from "../picture/Surya_graphic device-03.png";
import "./Userlayout.css";

const { Header, Sider, Content } = Layout;

interface UserLayoutProps {
  onLogout: () => void;
  user: userinterface | null;
}


const Adminlayout: React.FC<UserLayoutProps> = ({ onLogout, user }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(true);
  const [users, setUser] = useState<userinterface | null>(null);
  const [messageApi, contextHolder] = message.useMessage();

  // === โหลดข้อมูลผู้ใช้ ===
  useEffect(() => {
    const email = localStorage.getItem("email");
    if (email) {
      Getuserbyemail(email).then((res) => {
        if (res?.data) setUser(res.data);
      });
    }
  }, []);

  // === เปลี่ยน Title ===
  useEffect(() => {
    const titleMap: Record<string, string> = {
      "/": "Dashboard",
      "/setting": "Setting",
      "/report": "Report",
      "/Usermanagement": "Usermanagement",
      "/customer": "Customer",
      "/profile": "Profile",
      "/petitionfullaccess": "Petition Full Access",
      "/evaluation": "Activity Evaluation",
    };
    document.title = titleMap[location.pathname] || "SUT Club";
  }, [location.pathname]);

  // === Menu ข้างซ้าย ===
  const menuItems = [
    { key: "/", icon: <HomeOutlined />, label: "Dashboard" },
    { key: "/evaluation", icon: <FileTextOutlined />, label: "Evaluation Form" },
    { key: "/setting", icon: <SettingOutlined />, label: "Setting" },
    { key: "/report", icon: <SettingOutlined />, label: "Report" },
    { key: "/customer", icon: <UserOutlined />, label: "Customer" },
    { key: "/Usermanagement", icon: <UserOutlined />, label: "Usermanagement" },
    { key: "/club-management", icon: <TeamOutlined />, label: "Club Management" },
    { key: "/chat-management", icon: <MessageOutlined />, label: "Chat Management" },
    { key: "/club", icon: <TeamOutlined />, label: "Club" },
    { key: "/petitionfullaccess", icon: <SettingOutlined />, label: "Petition Full Access" },
    { key: "/approvalmanagement", icon: <FileDoneOutlined />, label: "Approval Management" },
    { key: "/budgetmanagement", icon: <DollarOutlined />, label: "Budget Management" },
  ];

  // === Dropdown โปรไฟล์ ===
  const profileMenu = (
    <Menu
      items={[
        {
          key: "profile",
          label: "My Profile",
          onClick: () => navigate("/profile"),
        },
        {
          key: "logout",
          danger: true,
          icon: <LogoutOutlined />,
          label: "Logout",
          onClick: () => {
            localStorage.removeItem("token");
            localStorage.removeItem("email");
            localStorage.removeItem("isLogin");

            onLogout();
            toast.info("ออกจากระบบสำเร็จ 👋", { autoClose: 1500 });
            messageApi.success("บันทึกข้อมูลสำเร็จ!");

            navigate("/", { replace: true });
          },
        },
      ]}
    />
  );

  return (
    <Layout style={{ minHeight: "100vh", background: "#fff" }}>
      {contextHolder}

      {/* === SIDEBAR === */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={225}
        collapsedWidth={100} // <--- ให้มันหดเหลือ 60px
        onMouseEnter={() => setCollapsed(false)} // <--- ชี้ = ขยาย
        onMouseLeave={() => setCollapsed(true)} // <--- ออก = หุบ
        style={{
          background:
            "linear-gradient(to bottom, rgba(253,111,59,1) 0%, rgba(253,155,61,1) 50%, rgba(254,202,60,1) 100%)",
          transition: "all 0.45s cubic-bezier(0.22, 0.61, 0.36, 1)",
        }}
      >
        {/* Logo + Animation */}
        <div
          style={{
            textAlign: "center",
            padding: collapsed ? "12px" : "20px",
            height: 64,
            overflow: "hidden",
            marginBottom: "10px",
          }}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={collapsed ? "small" : "full"}
              src={collapsed ? sutSmall : sutFull}
              alt="Logo"
              className="logo-img"
              initial={{ opacity: 0, scale: 0.9, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              style={{
                width: collapsed ? "60px" : "140px",
                cursor: "pointer",
                marginTop: collapsed ? "10px" : "0px",
              }}
              onClick={() => navigate("/")}
            />
          </AnimatePresence>
        </div>

        {/* Sidebar Menu */}
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          style={{ background: "transparent" }}
          items={menuItems.map((item) => ({
            ...item,
            onClick: () => navigate(item.key),
            style: { marginBottom: "10px" },
          }))}
        />
      </Sider>

      {/* === MAIN AREA === */}
      <Layout>
        {/* Header ใหม่แบบ FullLayout */}
        <Header
          style={{
            padding: "0 20px",
            background: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #f0f0f0",
            position: "relative", // <--- required
          }}
        >
          {/* Search Bar (ของ Userlayout เดิม) */}
          <input
            type="text"
            placeholder="🔍︎ ค้นหาชมรมหรือกิจกรรม..."
            className="search-input"
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: "240px",
              padding: "6px 12px",
              borderRadius: "6px",
              border: "1px solid #ddd",
              background: "#FD9B3D",
              zIndex: 10,
            }}
          />

          {/* Profile */}
          <Dropdown overlay={profileMenu} placement="bottomRight">
            <div
              className="profile-area"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "30px", // <--- THIS makes a gap
                marginLeft: "auto",
              }}
            >
              <span className="profile-name">
                {user?.firstname} {user?.lastname}
              </span>
              <Avatar
                src="https://api.dicebear.com/6.x/identicon/svg?seed=guest" //src={user?.profileImage || "https://api.dicebear.com/6.x/identicon/svg?seed=guest"} ตอนใช้งานจริง
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "#fff",
                  border: "1px solid #ddd",
                  padding: "2px",
                }}
              />
            </div>
          </Dropdown>
        </Header>

        {/* Content */}
        <Content
          style={{
            padding: 24,
            background: "#fff",
            minHeight: "calc(100vh - 64px)",
          }}
        >
          <Outlet />
        </Content>
      </Layout>
      {/* === Floating Cute Menu (มุมล่างขวา) === */}
      <div className="floating-menu-container">
        <div className="menu-items">
          <a
            href="https://www.sut.ac.th/"
            target="_blank"
            className="menu-item"
          >
            Website
          </a>
          <a
            href="https://www.facebook.com/sutnews"
            target="_blank"
            className="menu-item"
          >
            Facebook
          </a>
          <a
            href="https://www.youtube.com/@SUTnews"
            target="_blank"
            className="menu-item"
          >
            Youtube
          </a>
        </div>

        {/* ไอคอนหลัก (โลโก้น่ารักๆ ที่คุณจะเปลี่ยนเอง) */}
        <img src={cuteLogo} className="floating-main-icon" alt="menu" />
      </div>
    </Layout>
  );
};

export default Adminlayout;
