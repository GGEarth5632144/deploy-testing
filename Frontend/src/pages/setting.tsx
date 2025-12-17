import React from "react";
import { usePageGuard } from "../hooks/usePageGuard";

const Customer: React.FC = () => {
  usePageGuard(); // 🔒 เรียกตัวป้องกัน

  return <div>หน้า Setting</div>;
};

export default Customer;
