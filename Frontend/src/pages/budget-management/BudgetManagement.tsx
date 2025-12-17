import React, { useState } from "react";
import { Card, Button, Table, Tag, Space, Modal, message, Input } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";

import ExpenseForm from "./ExpenseForm";
import type { ColumnsType } from "antd/es/table";
import "./BudgetManagement.css";

interface Expense {
  id: number;
  name: string;
  date: string;
  amount: number;
  category: string;
  note?: string;
  categoryColor: string;
}

const BudgetManagement: React.FC = () => {


  // Mock activity name - ชะเอมจะเปลี่ยนตอนเชื่อม API
  const activityName = "กิจกรรม ไม่ยากถ้าอยากเรียนดี";

  // mock data
  const [expenses, setExpenses] = useState<Expense[]>([
    {
      id: 1,
      date: "15/08/2568",
      name: "ค่าเช่าห้องประชุม",
      category: "สถานที่",
      categoryColor: "purple",
      amount: 5000,
      note: "จองห้องตึก 1",
    },
    {
      id: 2,
      date: "17/08/2568",
      name: "ค่าอาหารกลางวัน",
      category: "อาหารและเครื่องดื่ม",
      categoryColor: "orange",
      amount: 2500,
      note: "สำหรับผู้ร่วมกิจกรรม 20 คน",
    },
  ]);

  const totalBudget = 25000;
  const used = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remain = totalBudget - used;

  // SEARCH
  const [search, setSearch] = useState("");
  const filteredExpenses = expenses.filter((item) => {
    const keyword = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(keyword) ||
      item.category.toLowerCase().includes(keyword) ||
      item.amount.toString().includes(keyword) ||
      item.date.includes(keyword) ||
      (item.note ? item.note.toLowerCase().includes(keyword) : false)
    );
  });

  // ADD & EDIT STATES
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [editingItem, setEditingItem] = useState<Expense | null>(null);

  // ADD HANDLER
  const handleAdd = (values: any) => {
    if (values.amount > remain) {
      message.error("งบประมาณคงเหลือไม่เพียงพอ!");
      return;
    }

    // helper to get color
    const getCategoryColor = (cat: string) => {
      switch (cat) {
        case "อาหารและเครื่องดื่ม": return "orange";
        case "สถานที่": return "purple";
        case "เดินทาง": return "blue";
        case "อุปกรณ์": return "cyan";
        default: return "default";
      }
    }

    const newItem: Expense = {
      id: Date.now(),
      name: values.name,
      amount: values.amount,
      note: values.note,
      date: new Date().toLocaleDateString("th-TH"),
      category: values.category || "ค่าใช้จ่าย",
      categoryColor: getCategoryColor(values.category),
    };

    setExpenses([...expenses, newItem]);
    setOpenAdd(false);
    message.success("เพิ่มรายการสำเร็จ");
  };

  // EDIT HANDLER
  const handleEdit = (values: any) => {
    if (!editingItem) return;

    // Check if new amount exceeds remaining budget
    // allow change if (newAmount - oldAmount) <= remain
    const diff = values.amount - editingItem.amount;

    if (diff > remain) {
      message.error("งบประมาณคงเหลือไม่เพียงพอสำหรับการแก้ไขนี้!");
      return;
    }

    const updated = expenses.map((e) =>
      e.id === editingItem.id ? { ...e, ...values } : e
    );

    setExpenses(updated);
    setOpenEdit(false);
    message.success("แก้ไขรายการสำเร็จ");
  };

  // DELETE HANDLER
  const confirmDelete = (id: number) => {
    Modal.confirm({
      title: "ต้องการลบรายการนี้หรือไม่?",
      okText: "ลบ",
      okType: "danger",
      cancelText: "ยกเลิก",
      onOk: () => {
        console.log("DELETE CONFIRMED");
        setExpenses((prev) => prev.filter((e) => e.id !== id));
        message.success("ลบรายการสำเร็จ");
      },
    });
  };

  // TABLE COLUMNS
  const columns: ColumnsType<Expense> = [
    { title: "วันที่", dataIndex: "date", key: "date" },
    { title: "ชื่อรายการ", dataIndex: "name", key: "name" },

    {
      title: "หมวดหมู่",
      dataIndex: "category",
      key: "category",
      render: (_, item) => <Tag color={item.categoryColor}>{item.category}</Tag>,
    },

    {
      title: "จำนวนเงิน (บาท)",
      dataIndex: "amount",
      key: "amount",
      render: (val) => val.toLocaleString(),
    },

    {
      title: "จัดการ",
      key: "actions",
      width: 150,
      render: (_, item) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => {
              setEditingItem(item);
              setOpenEdit(true);
            }}
          />

          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={() => confirmDelete(item.id)}
          />
        </Space>
      ),
    },
  ];

  return (
    <div className="budget-ant-container">
      <h1 className="page-title">{activityName}</h1>
      <p className="page-subtitle">รายละเอียดงบประมาณของกิจกรรม</p>

      {/* SUMMARY CARDS */}
      <div className="summary-grid">
        <Card className="summary-card">
          <p className="label">งบประมาณทั้งหมด</p>
          <p className="value">฿{totalBudget.toLocaleString()}</p>
        </Card>

        <Card className="summary-card">
          <p className="label">ยอดใช้จ่ายรวม</p>
          <p className="value">฿{used.toLocaleString()}</p>
        </Card>

        <Card className="summary-card">
          <p className="label">ยอดเงินคงเหลือ</p>
          <p className="value remain">฿{remain.toLocaleString()}</p>
        </Card>
      </div>

      {/* SEARCH + ADD */}
      <div className="action-bar">
        <Input
          placeholder="ค้นหารายการ..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 260 }}
        />

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setOpenAdd(true)}
        >
          เพิ่มรายการค่าใช้จ่าย
        </Button>
      </div>

      {/* TABLE */}
      <Card style={{ marginTop: 16 }}>
        <Table
          columns={columns}
          dataSource={filteredExpenses}
          pagination={{ pageSize: 5 }}
          rowKey="id"
        />
      </Card>

      {/* MODALS */}
      <ExpenseForm
        open={openAdd}
        onCancel={() => setOpenAdd(false)}
        onSubmit={handleAdd}
        activityName={activityName}
      />

      <ExpenseForm
        open={openEdit}
        onCancel={() => setOpenEdit(false)}
        onSubmit={handleEdit}
        initialData={editingItem!}
        activityName={activityName}
      />
    </div>
  );
};

export default BudgetManagement;
