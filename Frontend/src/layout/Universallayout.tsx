// === Userlayout.tsx (เวอร์ชันผู้ใช้ยังไม่ Sign in) ===
import React, { useEffect, useState } from "react";
import { HomeOutlined, SettingOutlined, TeamOutlined } from "@ant-design/icons";
import { Layout, Menu, Dropdown, Modal } from "antd";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import sutFull from "../picture/SUT_logo_h_en_wh.png";
import sutSmall from "../picture/SUT_logo_white.png";
import cuteLogo from "../picture/Surya_graphic device-03.png";
import LoginPage from "../pages/Authentication/login";
import "./๊Universallayout.css";

const { Header, Sider, Content } = Layout;

interface UniversalProps {
  onLogin: (token: string) => void;
}

const Universallayout: React.FC<UniversalProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(true);
  const [openSignIn, setOpenSignIn] = useState(false);

  // === เปลี่ยน Title ===
  useEffect(() => {
    const titleMap: Record<string, string> = {
      "/": "Dashboard",
      "/setting": "Setting",
      "/report": "Report",
      "/user": "User",
    };
    document.title = titleMap[location.pathname] || "SUT Club";
  }, [location.pathname]);

  // === เมนูข้างซ้าย ===
  const menuItems = [
    { key: "/", icon: <HomeOutlined />, label: "Dashboard" },
    { key: "/clubs", icon: <TeamOutlined />, label: "Clubs" },
    { key: "/setting", icon: <SettingOutlined />, label: "Setting" },
    { key: "/report", icon: <SettingOutlined />, label: "Report" },
  ];

  // === Dropdown → มีแค่ Sign in ===
  const profileMenu = (
    <Menu
      items={[
        {
          key: "signin",
          label: "Sign in",
          onClick: () => setOpenSignIn(true),
        },
      ]}
    />
  );

  return (
    <Layout style={{ minHeight: "100vh", background: "#fff" }}>
      {/* ========== SIDEBAR ========== */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={225}
        collapsedWidth={100}
        onMouseEnter={() => setCollapsed(false)}
        onMouseLeave={() => setCollapsed(true)}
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

      {/* ========== MAIN AREA ========== */}
      <Layout>
        {/* Header */}
        <Header
          style={{
            padding: "0 20px",
            background: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #f0f0f0",
            position: "relative",
          }}
        >
          {/* Search Bar */}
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

          {/* ========== Sign in button ========== */}
          <Dropdown overlay={profileMenu} placement="bottomRight">
            <div
              className="profile-area"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginLeft: "auto",
                paddingRight: "10px",
                cursor: "pointer",
              }}
            >
              <span className="profile-name" style={{ fontWeight: 600 }}>
                Guest
              </span>

              <img
                src="https://api.dicebear.com/6.x/identicon/svg?seed=guest"
                alt="guest avatar"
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

        <Modal
          open={openSignIn}
          footer={null}
          onCancel={() => setOpenSignIn(false)}
          centered
          className="signin-modal"
          width={1200}
        >
          <LoginPage
            onLogin={(token: string) => {
              localStorage.setItem("token", token);

              // ⭐⭐ แจ้ง App.tsx ว่ามีการ login แล้ว ⭐⭐
              onLogin(token);

              setOpenSignIn(false);

              // ⭐ ให้ AppRoutes ทำงานเอง ไม่ต้อง navigate
              navigate("/", { replace: true });
            }}
          />
        </Modal>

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

      {/* Floating Menu */}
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

        <img src={cuteLogo} className="floating-main-icon" alt="menu" />
      </div>
    </Layout>
  );
};

export default Universallayout;
