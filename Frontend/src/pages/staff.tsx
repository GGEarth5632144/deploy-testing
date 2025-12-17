import React from "react";
import { usePageGuard } from "../hooks/usePageGuard";

const Staff: React.FC = () => {
  usePageGuard(); // 🔒 เรียกตัวป้องกัน

  return <div>staff test</div>;
};

export default Staff;