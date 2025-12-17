// === App.tsx ===
import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, useRoutes } from "react-router-dom";

import Usernotloginroutes from "./routers/Usernotloginroutes";
import AdminRoutes from "./routers/Adminroute";
import StaffRoutes from "./routers/Staffroute";
import UserRoutes from "./routers/Userroute";

import { jwtDecode } from "jwt-decode";
import { Getuserbyemail } from "./services/https";
import type { userinterface } from "./Interface/User";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface TokenPayload {
  email: string;
  exp: number;
}

// ดึง email จาก token
const emailFromToken = (token: string): string => {
  try {
    const decoded = jwtDecode<TokenPayload>(token);
    return decoded.email;
  } catch {
    return "";
  }
};

// ============ AppRoutes Component (ไม่มี ERROR Hooks) ============
const AppRoutes = ({
  isLoggedIn,
  user,
  loadingUser,
  onLogin,
  onLogout,
}: {
  isLoggedIn: boolean;
  user: userinterface | null;
  loadingUser: boolean;
  onLogin: (token: string) => void;
  onLogout: () => void;
}) => {
  let routes;

  // 1) ระหว่างโหลด token/user
  if (loadingUser) {
    routes = [{ path: "*", element: <div>Loading...</div> }];
  }

  // 2) ยังไม่ login
  else if (!isLoggedIn) {
    routes = Usernotloginroutes(onLogin);
  }

  // 3) login แล้ว แต่ user ยังไม่มา (กำลัง fetch)
  else if (isLoggedIn && !user) {
    routes = [{ path: "*", element: <div>Loading user...</div> }];
  }

  // 4) Login สำเร็จ + user มีแล้ว
  else {
    const role = user?.role?.role;

    if (role === "Admin") {
      routes = AdminRoutes(onLogout, user);
    } else if (role === "Staff") {
      routes = StaffRoutes(onLogout, user);
    } else if (role === "User" || role === "Clubadmin" || role === "Clubmember") {
      routes = UserRoutes(onLogout, user);
    } else {
      routes = Usernotloginroutes(onLogin);
    }
  }

  // ⛔ useRoutes() ต้องถูกเรียกทีเดียวเท่านั้น
  return useRoutes(routes);
};

// ============ MAIN APP ============
const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [user, setUser] = useState<userinterface | null>(null);
  const [loadingUser, setLoadingUser] = useState<boolean>(true);

  // โหลด user หลังรีเฟรชหน้า
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoadingUser(false);
      return;
    }

    const decoded = jwtDecode<TokenPayload>(token);

    // token หมดอายุ → logout
    if (decoded.exp * 1000 < Date.now()) {
      handleLogout();
      setLoadingUser(false);
      return;
    }

    setIsLoggedIn(true);

    const email = decoded.email;

    Getuserbyemail(email)
      .then((res) => {
        if (res?.status === 200) {
          setUser(res.data);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch user:", err);
      })
      .finally(() => {
        setLoadingUser(false);
      });
  }, []);

  // หลัง login สำเร็จ
  const handleLogin = (token: string) => {
    const email = emailFromToken(token);

    localStorage.setItem("token", token);
    localStorage.setItem("token_type", "Bearer");
    localStorage.setItem("email", email);

    setIsLoggedIn(true);

    const decoded = jwtDecode<TokenPayload>(token);

    // หมดอายุหลัง login → logout
    if (decoded.exp * 1000 < Date.now()) {
      handleLogout();
      return;
    }

    Getuserbyemail(email)
      .then((res) => {
        if (res?.status === 200) {
          setUser(res.data);
        }
      })
      .catch((err) => {
        console.error("โหลดผู้ใช้หลัง login ไม่สำเร็จ:", err);
      });
  };

  // logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("token_type");
    localStorage.removeItem("email");
    setIsLoggedIn(false);
    setUser(null);
  };

  return (
    <Router>
      <ToastContainer position="top-right" autoClose={500} theme="colored" />

      <AppRoutes
        isLoggedIn={isLoggedIn}
        user={user}
        loadingUser={loadingUser}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />
    </Router>
  );
};

export default App;
