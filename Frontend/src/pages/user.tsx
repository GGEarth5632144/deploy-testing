import React from "react";
import { usePageGuard } from "../hooks/usePageGuard";

const User: React.FC = () => {
  usePageGuard(); // 🔒 เรียกตัวป้องกัน

  return <div>user test</div>;
};

export default User;