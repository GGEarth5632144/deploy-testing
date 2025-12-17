import React, { useState } from "react";
import { Card, Input, Button, Space } from "antd";
import { useNavigate } from "react-router-dom";
import "./BudgetOverview.css";

const BudgetOverview: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const summary = {
    total: 75000,
    used: 7500,
    remain: 17500,
  };

  // mock activity list (รอเชื่อมหลังบ้าน)
  const activities = [
    {
      id: 1,
      name: "กิจกรรม ไม่ยากถ้าอยากเรียนดี",
      budget: 25000,
      remain: 17500,
    },
    {
      id: 2,
      name: "Hackathon",
      budget: 25000,
      remain: 17500,
    },
  ];

  const filteredActivities = activities.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="budget-overview-container">

      <h1 className="page-title">งบประมาณทั้งหมด</h1>
      <p className="page-subtitle">
        รายละเอียดงบประมาณทั้งหมดของกิจกรรม
      </p>

      {/* Summary Grid */}
      <div className="summary-grid">
        <Card className="summary-card">
          <p className="label">งบประมาณทั้งหมด</p>
          <p className="value">฿{summary.total.toLocaleString()}</p>
        </Card>

        <Card className="summary-card">
          <p className="label">ยอดใช้จ่ายรวม</p>
          <p className="value">฿{summary.used.toLocaleString()}</p>
        </Card>

        <Card className="summary-card">
          <p className="label">ยอดเงินคงเหลือ</p>
          <p className="value remain">฿{summary.remain.toLocaleString()}</p>
        </Card>
      </div>

      {/* Search + Add Button */}
      <div className="action-bar">
        <Input
          placeholder="ค้นหารายการ..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 260 }}
        />
      </div>

      {/* List of activities */}
      <div className="activity-list">
        {filteredActivities.map((a) => (
          <Card
            className="activity-card"
            key={a.id}
            bodyStyle={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}
          >
            <div style={{ flex: 1 }}>
              <h3 className="activity-name">{a.name}</h3>
              <p className="activity-sub">
                งบประมาณ: ฿{a.budget.toLocaleString()} | คงเหลือ: ฿
                {a.remain.toLocaleString()}
              </p>
            </div>

            <Button
              type="primary"
              danger={false}
              style={{ backgroundColor: "#FD9B3D", borderColor: "#FD9B3D", marginLeft: "16px" }}
              onClick={() => navigate(`/budget-management/${a.id}`)}
            >
              จัดการงบประมาณ
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default BudgetOverview;
