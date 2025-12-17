import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Typography,
  Card,
  Input,
  Tag,
  message,
  Modal,
  Form,
  DatePicker,
  InputNumber,
  Checkbox,
  Divider,
  Tooltip,
} from "antd";
import type { PetitionInterface } from "../../Interface/Petition";
import { GetAllPetitions } from "../../services/https/petition/petition";
import { CreatePetitionSubmission } from "../../services/https/petition/petitionattatchment";
import { Getuserbyemail } from "../../services/https/index";
import { GetUserClubs } from "../../services/https/index";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./PetitionManagement.css";

import {
  SearchOutlined,
  FileTextOutlined,
  SendOutlined, // ไอคอนส่ง
} from "@ant-design/icons";

const { Title, Text } = Typography;

const Petition: React.FC = () => {
  const [data, setData] = useState<PetitionInterface[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchText, setSearchText] = useState("");

  // ✅ State สำหรับ Modal การกรอกฟอร์ม
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPetition, setCurrentPetition] =
    useState<PetitionInterface | null>(null);
  const [formFields, setFormFields] = useState<any[]>([]); // เก็บโครงสร้างฟอร์ม (JSON)
  const [userForm] = Form.useForm(); // Antd Form Instance
  // ✅ เพิ่ม state ตัวนี้เพื่อจำว่าแถวไหนกำลังเปิดอยู่
const [expandedRowKeys, setExpandedRowKeys] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await GetAllPetitions();
      if (res?.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error(err);
      message.error("ไม่สามารถดึงข้อมูลคำร้องได้");
    } finally {
      setLoading(false);
    }
  };

  // ✅ ฟังก์ชันเมื่อกดที่แถว: ถ้าเปิดอยู่ให้ปิด ถ้าปิดอยู่ให้เปิด
  const onRowClick = (record: PetitionInterface) => {
    const key = record.id || (record as any).ID;

    if (expandedRowKeys.includes(key)) {
      // ถ้ามี key นี้อยู่แล้ว (คือเปิดอยู่) -> ให้เอาออก (ปิด)
      setExpandedRowKeys(expandedRowKeys.filter((k) => k !== key));
    } else {
      // ถ้ายังไม่มี (คือปิดอยู่) -> ให้ใส่เข้าไป (เปิด)
      setExpandedRowKeys([...expandedRowKeys, key]);
    }
  };

  // ✅ ฟังก์ชันเมื่อกดปุ่ม "ยื่นคำร้อง" -> แกะ Form Data -> เปิด Modal
  const handleApply = (record: PetitionInterface) => {
    setCurrentPetition(record);

    // 1. ดึง JSON จาก record
    const rawFormData =
      record.form?.form_data || (record.form as any)?.FormData;

    if (!rawFormData) {
      message.error("ไม่พบข้อมูลแบบฟอร์ม (Form Data not found)");
      return;
    }

    // 2. แปลง JSON String -> Array เพื่อเอาไปวนลูปสร้าง Input
    try {
      const parsedData = JSON.parse(rawFormData);
      // เช็คว่าอยู่ในรูปแบบ { fields: [...] } หรือ [...] เฉยๆ
      const fields = parsedData.fields ? parsedData.fields : parsedData;
      setFormFields(fields);

      // 3. เปิด Modal
      setIsModalOpen(true);
    } catch (error) {
      console.error("JSON Parse Error:", error);
      message.error("รูปแบบฟอร์มไม่ถูกต้อง");
    }
  };

  // ✅ ฟังก์ชันเมื่อกด "ส่งคำร้อง" (Submit)
  const handleFinish = async (values: any) => {
    try {
      // -------------------------------------------------------
      // STEP 1: หา User ID จาก Email
      // -------------------------------------------------------
      const email = localStorage.getItem("email");
      if (!email) {
        toast.error("กรุณาเข้าสู่ระบบใหม่ (ไม่พบ Email)", { theme: "colored" });
        return;
      }

      const userRes = await Getuserbyemail(email);

      if (userRes.status !== 200 || !userRes.data) {
        toast.error("ไม่พบข้อมูลผู้ใช้งาน", { theme: "colored" });
        return;
      }

      const realUserId = userRes.data.ID || userRes.data.id;
      console.log("✅ User ID:", realUserId);

      // -------------------------------------------------------
      // STEP 2: เอา User ID ไปหา Club ID
      // -------------------------------------------------------
      let realClubId = null; // ตั้งค่าเริ่มต้นเป็น null (nil)

      // เรียกฟังก์ชันหาชมรม (ที่คุณต้องมี API รองรับ)
      const clubRes = await GetUserClubs(realUserId);

      // ถ้าเจอข้อมูลชมรม และมี ClubID
      if (clubRes && (clubRes.ClubID || clubRes.club_id)) {
        realClubId = clubRes.ClubID || clubRes.club_id;
        console.log("✅ User อยู่ชมรม ID:", realClubId);
      } else {
        console.log("⚠️ User นี้ไม่มีชมรม (Club ID = null)");
      }

      // -------------------------------------------------------
      // STEP 3: เช็ค ID คำร้อง
      // -------------------------------------------------------
      if (!currentPetition?.id && !(currentPetition as any)?.ID) {
        toast.error("ไม่พบ ID คำร้อง", { theme: "colored" });
        return;
      }

      // -------------------------------------------------------
      // STEP 4: เตรียม Payload
      // -------------------------------------------------------
      const payload = {
        petition_id: Number(
          currentPetition?.id || (currentPetition as any)?.ID
        ),

        user_id: realUserId, // ✅ ID ผู้ใช้จาก DB
        club_id: realClubId, // ✅ ID ชมรมจาก DB (จะเป็นเลข หรือ null ก็ได้)

        form_data: JSON.stringify(values),
      };

      console.log("🚀 Sending Payload:", payload);

      // -------------------------------------------------------
      // STEP 5: ยิง API สร้างคำร้อง
      // -------------------------------------------------------
      const res = await CreatePetitionSubmission(payload);

      if (res?.status === 201 || res?.status === 200) {
        toast.success("ส่งคำร้องเรียบร้อยแล้ว!", { theme: "colored" });
        setIsModalOpen(false);
        userForm.resetFields();
      } else {
        toast.error(
          "ส่งคำร้องไม่สำเร็จ: " + (res?.data?.error || "Unknown Error"),
          { theme: "colored" }
        );
      }
    } catch (error) {
      console.error(error);
      toast.error("เกิดข้อผิดพลาด", { theme: "colored" });
    }
  };

  const filteredData = data.filter((item) => {
    return item.title.toLowerCase().includes(searchText.toLowerCase());
  });

  const columns = [
    {
      title: "ชื่อคำร้อง",
      dataIndex: "title",
      key: "title",
      width: "30%",
      render: (t: string) => (
        <span style={{ fontWeight: 600, fontSize: "16px", color: "#333" }}>
          {t}
        </span>
      ),
    },
    {
      title: "รายละเอียด",
      dataIndex: "detail",
      key: "detail",
      width: "40%",
      ellipsis: true, // ตัดคำถ้ายาวเกิน
      render: (t: string) => <span style={{ color: "#666" }}>{t}</span>,
    },
    {
      title: "ประเภท",
      dataIndex: ["petition_type", "name"],
      key: "type",
      width: "15%",
      render: (t: string) => (
        <Tag
          color="blue"
          style={{
            borderRadius: "12px",
            border: "none",
            background: "#e6f7ff",
            color: "#1890ff",
          }}
        >
          {t}
        </Tag>
      ),
    },
    {
      title: "ดำเนินการ",
      key: "action",
      align: "center" as const,
      render: (_: any, record: PetitionInterface) => (
        <Button
          type="primary"
          size="middle"
          icon={<FileTextOutlined />}
          className="primary-gradient-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleApply(record);
          }}
        >
          ยื่นคำร้อง
        </Button>
      ),
    },
  ];

  return (
    <div className="petition-page-container">
      <ToastContainer />
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0, color: "#333" }}>
          ศูนย์รวมคำร้อง (Petition Center)
        </Title>
        <Text type="secondary" style={{ fontSize: "16px" }}>
          เลือกหัวข้อคำร้องที่คุณต้องการยื่นเรื่องต่อมหาวิทยาลัย
        </Text>
      </div>

      <Card bordered={false} className="glass-card">
        <div style={{ marginBottom: 24 }}>
          <Input
            prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
            placeholder="ค้นหาหัวข้อคำร้อง..."
            style={{ width: 350, height: 45, borderRadius: "8px" }}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />
        </div>

        <Table
          dataSource={filteredData}
          columns={columns}
          rowKey={(r) => r.id || (r as any).ID}
          loading={loading}
          pagination={{ pageSize: 6 }}
          className="custom-table"
          // ✅ ส่วนที่ 1: ควบคุมการขยายแถว
          expandable={{
            expandedRowRender: (record) => (
              <div
                style={{
                  padding: "10px 20px",
                  background: "#fafafa",
                  borderRadius: "8px",
                }}
              >
                <p style={{ margin: 0, fontWeight: "bold", color: "#1890ff" }}>
                  รายละเอียดคำร้อง:
                </p>
                <p
                  style={{
                    margin: "5px 0 0 0",
                    color: "#555",
                    fontSize: "15px",
                    lineHeight: "1.6",
                  }}
                >
                  {record.detail}
                </p>
              </div>
            ),
            expandedRowKeys: expandedRowKeys,
            expandIconColumnIndex: -1,//ปิดไอ +- ด้านซ้าย
          }}
          // ✅ ส่วนที่ 2: สั่งให้คลิกที่แถวแล้วเรียกฟังก์ชัน toggle
          onRow={(record) => ({
            onClick: () => onRowClick(record), // คลิกซ้ายธรรมดา
            style: { cursor: "pointer" }, // เปลี่ยนเมาส์เป็นรูปนิ้วมือ
          })}
        />
      </Card>

      {/* ✅ Modal แสดงฟอร์ม Dynamic (สำคัญ) */}
      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <FileTextOutlined style={{ fontSize: 20, color: "#1890ff" }} />
            <div>
              <Title level={4} style={{ margin: 0 }}>
                {currentPetition?.title}
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                กรุณากรอกข้อมูลให้ครบถ้วน
              </Text>
            </div>
          </div>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={600}
        className="centered-modal"
      >
        <Divider style={{ marginTop: 0 }} />
        <Form form={userForm} layout="vertical" onFinish={handleFinish}>
          {/* 🔥 Loop สร้าง Input ตาม JSON ที่แกะมา */}
          {formFields.map((field: any, index: number) => {
            // Mapping: DB (name, type) -> Form Component
            const label = field.name;
            const type = field.type;

            return (
              <Form.Item
                key={index}
                label={<span style={{ fontWeight: 500 }}>{label}</span>}
                name={label} // ใช้ชื่อคำถามเป็นชื่อตัวแปรเลย (เวลา Submit จะได้ Key เป็นชื่อคำถาม)
                rules={
                  type !== "checkbox"
                    ? [{ required: true, message: `กรุณาระบุ ${label}` }]
                    : []
                }
                valuePropName={type === "checkbox" ? "checked" : "value"}
              >
                {/* เลือก Input ตามประเภท */}
                {type === "text" && (
                  <Input size="large" placeholder={`กรอก${label}`} />
                )}
                {type === "textarea" && (
                  <Input.TextArea rows={3} placeholder={`กรอก${label}`} />
                )}
                {type === "number" && (
                  <InputNumber
                    style={{ width: "100%" }}
                    size="large"
                    placeholder="0"
                  />
                )}
                {type === "date" && <DateInputWithLocale />}
                {type === "checkbox" && <Checkbox>ยืนยัน / ใช่</Checkbox>}
              </Form.Item>
            );
          })}

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 10,
              marginTop: 20,
            }}
          >
            <Button size="large" onClick={() => setIsModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              icon={<SendOutlined />}
              className="primary-gradient-btn"
            >
              ส่งคำร้อง
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

// 🛠️ Component ย่อยสำหรับ DatePicker (เผื่ออยาก Custom Locale ในอนาคต)
const DateInputWithLocale = (props: any) => (
  <DatePicker
    {...props}
    style={{ width: "100%" }}
    size="large"
    format="DD/MM/YYYY"
  />
);

export default Petition;
