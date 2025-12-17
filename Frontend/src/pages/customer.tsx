import React from "react";
import { usePageGuard } from "../hooks/usePageGuard";

const Customer: React.FC = () => {
  const allowed = usePageGuard();
  if (!allowed) return null; // ยังไม่อนุญาตให้ render

  return <div>หน้า Customer</div>;
};

export default Customer;
