import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Typography,
  Card,
  Input,
  Tag,
  Modal,
  Form,
  Select,
  Row,
  Col,
  Space,
  Tooltip,
  Steps,
  Dropdown,
  type MenuProps, // ✅ เพิ่ม Steps Component
} from "antd";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import type { PetitionInterface } from "../../Interface/Petition";
import type { PetitionTypeInterface } from "../../Interface/PetitionType";

// Import Services
import {
  GetAllPetitions,
  CreatePetition,
  DeletePetition,
  UpdatePetition,
} from "../../services/https/petition/petition";
import { GetAllPetitionTypes } from "../../services/https/petition/petitiontype";
// ✅ Import Service ของ Form เพิ่มเข้ามา (ต้องมีไฟล์นี้นะครับ)
import { CreateForm, UpdateForm } from "../../services/https/petition/Form";

import "./PetitionfullaccessManagement.css";

import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  ArrowRightOutlined, // ✅ ไอคอนถัดไป
  ArrowLeftOutlined, // ✅ ไอคอนย้อนกลับ
  MinusCircleOutlined, // ✅ ไอคอนลบช่อง
  FileTextOutlined,
  AlignLeftOutlined,
  NumberOutlined,
  CalendarOutlined,
  CheckSquareOutlined,
  DownOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const PetitionFullAccess: React.FC = () => {
  const [data, setData] = useState<PetitionInterface[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchText, setSearchText] = useState("");

  // States สำหรับ Modal
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState<number | null>(null);

  // ✅ State สำหรับจัดการขั้นตอน (Step 0 = ข้อมูล, Step 1 = ฟอร์ม)
  const [currentStep, setCurrentStep] = useState(0);

  const [modal, contextHolder] = Modal.useModal();

  // เก็บ Form ID ของ Petition นั้นๆ (เพื่อใช้ตอน Update)
  const [currentFormId, setCurrentFormId] = useState<number | null>(null);

  const [form] = Form.useForm();
  const [petitionTypes, setPetitionTypes] = useState<PetitionTypeInterface[]>(
    []
  );

  useEffect(() => {
    loadData();
    loadMasterData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await GetAllPetitions();
      if (res?.data) setData(res.data);
    } catch (err) {
      console.error(err);
      toast.error("ไม่สามารถดึงข้อมูลคำร้องได้");
    } finally {
      setLoading(false);
    }
  };

  const loadMasterData = async () => {
    try {
      const resType = await GetAllPetitionTypes();
      if (resType?.data) setPetitionTypes(resType.data);
    } catch (error) {
      console.error("Error loading master data", error);
    }
  };

  // ✅ ฟังก์ชันกดปุ่ม "ถัดไป" (ตรวจสอบข้อมูลหน้าแรกก่อน)
  const handleNext = async () => {
    try {
      // ตรวจสอบเฉพาะ field ของหน้าแรก (Title, Detail, Type)
      await form.validateFields(["title", "detail", "petition_type_id"]);
      setCurrentStep(1); // ไปหน้า 2 (Form Builder)
    } catch (error) {
      // ถ้ากรอกไม่ครบ มันจะแดงเองอัตโนมัติ ไม่ต้องทำอะไร
    }
  };

  // ✅ ฟังก์ชันกดปุ่ม "ย้อนกลับ"
  const handleBack = () => {
    setCurrentStep(0);
  };

  // 🔥 CORE LOGIC: Save Form -> Save Petition
  // 🔥 CORE LOGIC: Save Form -> Save Petition
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const formFields = values.form_fields || [];
      const formPayload = {
        name: values.title + " Form",
        form_data: JSON.stringify({
          fields: formFields.map((f: any) => ({ name: f.label, type: f.key })),
        }), // ✅ แปลง format ให้ตรง DB
      };

      let activeFormId = currentFormId;

      // ---------------------------------------------------------
      // STEP 1: จัดการ Form
      // ---------------------------------------------------------
      if (isEdit && currentFormId) {
        // แก้ไข Form เดิม
        const resForm = await UpdateForm(currentFormId, formPayload);
        if (resForm?.status !== 200) {
          throw new Error(
            "บันทึกแบบฟอร์มไม่สำเร็จ: " +
              (resForm?.data?.error || "Unknown Error")
          );
        }
      } else {
        // สร้าง Form ใหม่
        const resForm = await CreateForm(formPayload);

        if (resForm?.status === 201 || resForm?.status === 200) {
          // 🔍 Debug: ดูว่า Backend ส่งอะไรมา
          console.log("Form Created Response:", resForm.data);

          // 🛠️ แก้ตรงนี้: ต้องเจาะเข้าไปใน .data อีกชั้น
          // เช็คทั้ง ID (ตัวใหญ่) และ id (ตัวเล็ก) กันเหนียว
          activeFormId = resForm.data.data.ID || resForm.data.data.id;

          if (!activeFormId) {
            throw new Error("สร้างฟอร์มสำเร็จ แต่ไม่ได้รับ ID กลับมา");
          }
        } else {
          throw new Error(
            "สร้างแบบฟอร์มไม่สำเร็จ: " +
              (resForm?.data?.error || "Unknown Error")
          );
        }
      }

      // ---------------------------------------------------------
      // STEP 2: จัดการ Petition
      // ---------------------------------------------------------
      console.log("Active Form ID to use:", activeFormId); // 🔍 เช็คว่า ID มาจริงไหม

      const petitionPayload: PetitionInterface = {
        title: values.title,
        detail: values.detail,
        petition_type_id: Number(values.petition_type_id),
        form_id: Number(activeFormId), // ✅ ต้องมีค่าแล้วตอนนี้
      };

      let resPetition;
      if (isEdit && currentId) {
        resPetition = await UpdatePetition(currentId, petitionPayload);
      } else {
        resPetition = await CreatePetition(petitionPayload);
      }

      if (resPetition?.status === 201 || resPetition?.status === 200) {
        setTimeout(() => {
          setOpen(false);
          form.resetFields();
          setCurrentStep(0);
          loadData();
          toast.success(
            isEdit ? "แก้ไขข้อมูลสำเร็จ 🎉" : "บันทึกข้อมูลสำเร็จ 🎉",
            { theme: "colored" }
          );
        }, 1000);
      } else {
        toast.error("บันทึกคำร้องไม่สำเร็จ: " + resPetition?.data?.error, {
          theme: "colored",
        });
      }
    } catch (error: any) {
      console.error("Error in handleSubmit:", error);
      toast.error(error.message || "เกิดข้อผิดพลาดในการบันทึก", {
        theme: "colored",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (record: PetitionInterface) => {
    try {
      setIsEdit(true);
      setCurrentId(record.id || (record as any).ID);
      setCurrentStep(0);

      const fId = record.form_id || record.form?.id || (record as any).FormID;
      setCurrentFormId(fId);

      let existingFields: {
        label: any; // DB: name -> Form: label
        key: any;
      }[] = [];

      const rawJson = record.form?.form_data || (record.form as any)?.FormData;
      if (rawJson) {
        try {
          const parsedObj = JSON.parse(rawJson);

          // ✅ 1. เช็คว่ามี key "fields" ไหม? ถ้ามีให้ดึงไส้ในออกมา
          const fieldsArray = parsedObj.fields ? parsedObj.fields : parsedObj;

          // ✅ 2. แปลงจาก Database (name, type) -> Frontend (label, key)
          if (Array.isArray(fieldsArray)) {
            existingFields = fieldsArray.map((item: any) => ({
              label: item.name, // DB: name -> Form: label
              key: item.type, // DB: type -> Form: key
            }));
          }
        } catch (e) {
          console.error("Parse Form Data Error", e);
          // ⚠️ แจ้งเตือนถ้าข้อมูลฟอร์มเสีย
          toast.error("ข้อมูลแบบฟอร์มไม่ถูกต้อง (JSON Error) ⚠️", {
            theme: "colored",
          });
        }
      }

      form.setFieldsValue({
        title: record.title,
        detail: record.detail,
        petition_type_id:
          record.petition_type_id ||
          record.petition_type?.id ||
          (record as any).PetitionTypeID,
        form_fields: existingFields, // ใส่ข้อมูลที่แปลงเสร็จแล้ว
      });

      setOpen(true);

      // ✅ (Optional) แจ้งเตือนว่าโหลดข้อมูลเสร็จแล้ว
      // ใช้ toast.info (สีฟ้า) จะเหมาะกว่า success เพราะยังไม่ได้บันทึก
      toast.info("โหลดข้อมูลสำหรับแก้ไขเรียบร้อย 📝", {
        theme: "colored",
        autoClose: 1000, // ตั้งเวลาให้หายเร็วหน่อย จะได้ไม่บังหน้าจอ
      });
    } catch (error) {
      toast.error("เกิดข้อผิดพลาดในการโหลดข้อมูล", { theme: "colored" });
    }
  };

  const handleDelete = (record: PetitionInterface) => {
    const petitionId = record.id || (record as any).ID;

    if (!petitionId) {
      toast.error("ไม่พบ ID ของรายการนี้ ⚠️", { theme: "colored" });
      return;
    }

    modal.confirm({
      title: "ยืนยันการลบแม่แบบคำร้อง",
      icon: <ExclamationCircleOutlined />,
      content: `คุณต้องการลบ "${record.title}" หรือไม่?`,
      okText: "ลบข้อมูล",
      okType: "danger",
      cancelText: "ยกเลิก",
      onOk: async () => {
        try {
          const res = await DeletePetition(petitionId);

          if (res?.status === 200) {
            setShowSuccessAnim(true);
            setTimeout(() => {
              setShowSuccessAnim(false);
              toast.success("ลบข้อมูลสำเร็จ 🎉", { theme: "colored" });
              loadData();
            }, 1000);
          } else {
            toast.error(res?.data?.error || "ลบข้อมูลไม่สำเร็จ ❌", {
              theme: "colored",
            });
          }
        } catch (error) {
          toast.error("เกิดข้อผิดพลาดในการเชื่อมต่อ ⚠️", { theme: "colored" });
        }
      },
    });
  };

  const filteredData = data.filter((item) => {
    return item.title.toLowerCase().includes(searchText.toLowerCase());
  });

  const columns = [
    {
      title: "ชื่อคำร้อง (Topic)",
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
      width: "35%",
      ellipsis: true,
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
      title: "จัดการ",
      key: "action",
      align: "center" as const,
      width: "20%",
      render: (_: any, record: PetitionInterface) => (
        <Space size="middle">
          <Tooltip title="แก้ไข">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              className="edit-button"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(record);
              }}
              style={{ height: "35px", width: "35px" }}
            />
          </Tooltip>
          <Tooltip title="ลบ">
            <Button
              type="primary"
              danger
              shape="circle"
              icon={<DeleteOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(record);
              }}
              style={{ height: "35px", width: "35px" }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="petition-page-container">
      {contextHolder}
      <ToastContainer />

      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0, color: "#333" }}>
          ระบบจัดการแม่แบบคำร้อง (Full Access)
        </Title>
        <Text type="secondary" style={{ fontSize: "16px" }}>
          เพิ่ม ลบ แก้ไข รายการคำร้องที่มีในระบบ
        </Text>
      </div>

      <Card bordered={false} className="glass-card">
        <div
          style={{
            marginBottom: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <Input
            prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
            placeholder="ค้นหา..."
            style={{ width: 350, height: 45, borderRadius: "8px" }}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />
          <button
            className="button-add-petition"
            onClick={() => {
              setIsEdit(false);
              setCurrentId(null);
              setCurrentFormId(null); // Reset Form ID
              setCurrentStep(0); // Reset Step
              form.resetFields();
              setOpen(true);
            }}
          >
            <PlusOutlined /> เพิ่มคำร้องใหม่
          </button>
        </div>

        <Table
          dataSource={filteredData}
          columns={columns}
          rowKey={(record) => record.id || (record as any).ID}
          loading={loading}
          className="custom-table"
          pagination={{
            pageSize: 5,
            showSizeChanger: true,
            pageSizeOptions: ["5", "10", "20"],
          }}
        />
      </Card>

      <Modal
        title={
          <Title level={4} style={{ margin: 0 }}>
            {isEdit ? "แก้ไขแม่แบบคำร้อง" : "สร้างแม่แบบคำร้องใหม่"}
          </Title>
        }
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={700} // ขยาย Modal ให้กว้างขึ้นหน่อยสำหรับ Form Builder
        className="centered-modal"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 20 }}>
          {/* ✅ แสดง Steps ว่าอยู่ขั้นตอนไหน */}
          <Steps
            current={currentStep}
            size="small"
            style={{ marginBottom: 24 }}
          >
            <Steps.Step title="ข้อมูลคำร้อง" />
            <Steps.Step title="ออกแบบฟอร์ม" />
          </Steps>

          {/* ================= STEP 0: ข้อมูลพื้นฐาน ================= */}
          <div style={{ display: currentStep === 0 ? "block" : "none" }}>
            <Card
              type="inner"
              title="1. รายละเอียดพื้นฐาน"
              bordered={false}
              style={{ boxShadow: "none" }}
            >
              <Row gutter={16}>
                <Col span={24}>
                  <Form.Item
                    label="หัวข้อคำร้อง (Topic)"
                    name="title"
                    rules={[{ required: true, message: "กรุณากรอกหัวข้อ" }]}
                  >
                    <Input
                      placeholder="เช่น คำร้องขอจัดตั้งชมรม"
                      size="large"
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    label="รายละเอียด (Detail)"
                    name="detail"
                    rules={[{ required: true, message: "กรุณากรอกรายละเอียด" }]}
                  >
                    <Input.TextArea
                      rows={3}
                      placeholder="อธิบายเกี่ยวกับคำร้องนี้..."
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    label="ประเภท (Type)"
                    name="petition_type_id"
                    rules={[{ required: true, message: "กรุณาเลือกประเภท" }]}
                  >
                    <Select
                      placeholder="เลือกประเภท"
                      size="large"
                      options={petitionTypes.map((t: any) => ({
                        value: t.id || t.ID,
                        label: t.name || t.Name,
                      }))}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            {/* ปุ่มของหน้า 1 */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
                marginTop: 20,
              }}
            >
              <Button size="large" onClick={() => setOpen(false)}>
                ยกเลิก
              </Button>
              <Button
                type="primary"
                size="large"
                onClick={handleNext}
                className="primary-gradient-btn"
              >
                ถัดไป <ArrowRightOutlined />
              </Button>
            </div>
          </div>

          {/* ================= STEP 1: Dynamic Form Builder ================= */}
          <div style={{ display: currentStep === 1 ? "block" : "none" }}>
            <Card
              type="inner"
              title="2. ออกแบบฟอร์ม (จำลองหน้าตาแบบฟอร์ม)"
              style={{ background: "#f0f2f5" }}
              size="small"
            >
              <Text
                type="secondary"
                style={{ display: "block", marginBottom: 15 }}
              >
                กำหนดหัวข้อคำถาม และรูปแบบช่องคำตอบที่ต้องการให้ผู้ใช้งานกรอก
              </Text>

              <Form.List name="form_fields">
                {(fields, { add, remove }) => {
                  // เมนูสำหรับเพิ่มช่อง (เหมือนเดิม)
                  const addFieldMenu: MenuProps["items"] = [
                    {
                      key: "text",
                      label: "ข้อความสั้น (ชื่อ, ตำแหน่ง)",
                      icon: <FileTextOutlined />,
                      onClick: () => add({ label: "", key: "text" }),
                    },
                    {
                      key: "textarea",
                      label: "ข้อความยาว (เหตุผล, รายละเอียด)",
                      icon: <AlignLeftOutlined />,
                      onClick: () => add({ label: "", key: "textarea" }),
                    },
                    {
                      key: "number",
                      label: "ตัวเลข (จำนวนคน, งบประมาณ)",
                      icon: <NumberOutlined />,
                      onClick: () => add({ label: "", key: "number" }),
                    },
                    {
                      key: "date",
                      label: "วันที่ (วันจัดงาน)",
                      icon: <CalendarOutlined />,
                      onClick: () => add({ label: "", key: "date" }),
                    },
                    { type: "divider" },
                    {
                      key: "checkbox",
                      label: "ช่องติ๊กถูก (ยอมรับเงื่อนไข)",
                      icon: <CheckSquareOutlined />,
                      onClick: () =>
                        add({
                          label: "ข้าพเจ้ายอมรับเงื่อนไข",
                          key: "checkbox",
                        }),
                    },
                  ];

                  return (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "15px",
                      }}
                    >
                      {fields.map(({ key, name, ...restField }) => (
                        <Card
                          key={key}
                          size="small"
                          style={{
                            borderRadius: "12px",
                            border: "1px solid #d9d9d9",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                          }}
                          bodyStyle={{ padding: "15px" }}
                        >
                          {/* 🛠️ ส่วนตั้งค่า (สำหรับ Admin) */}
                          <Row
                            gutter={12}
                            align="middle"
                            style={{ marginBottom: 12 }}
                          >
                            <Col span={14}>
                              <Text
                                strong
                                style={{ fontSize: "12px", color: "#8c8c8c" }}
                              >
                                หัวข้อคำถาม (Label)
                              </Text>
                              <Form.Item
                                {...restField}
                                name={[name, "label"]}
                                rules={[
                                  { required: true, message: "กรุณากรอกคำถาม" },
                                ]}
                                style={{ margin: 0 }}
                              >
                                <Input
                                  prefix={
                                    <EditOutlined
                                      style={{ color: "#bfbfbf" }}
                                    />
                                  }
                                  placeholder="เช่น ชื่อ-นามสกุล, เบอร์โทรศัพท์"
                                  style={{ fontWeight: 600, color: "#333" }}
                                />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Text
                                strong
                                style={{ fontSize: "12px", color: "#8c8c8c" }}
                              >
                                รูปแบบคำตอบ
                              </Text>
                              <Form.Item
                                {...restField}
                                name={[name, "key"]}
                                initialValue="text"
                                style={{ margin: 0 }}
                              >
                                <Select style={{ width: "100%" }}>
                                  <Select.Option value="text">
                                    abc ข้อความสั้น
                                  </Select.Option>
                                  <Select.Option value="textarea">
                                    ... ข้อความยาว
                                  </Select.Option>
                                  <Select.Option value="number">
                                    123 ตัวเลข
                                  </Select.Option>
                                  <Select.Option value="date">
                                    📅 วันที่
                                  </Select.Option>
                                  <Select.Option value="checkbox">
                                    ☑️ Checkbox
                                  </Select.Option>
                                </Select>
                              </Form.Item>
                            </Col>
                            <Col
                              span={2}
                              style={{ textAlign: "right", marginTop: "20px" }}
                            >
                              <Tooltip title="ลบหัวข้อนี้">
                                <MinusCircleOutlined
                                  onClick={() => remove(name)}
                                  style={{
                                    color: "#ff4d4f",
                                    cursor: "pointer",
                                    fontSize: "20px",
                                  }}
                                />
                              </Tooltip>
                            </Col>
                          </Row>

                          {/* 👁️‍🗨️ ส่วนแสดงตัวอย่าง (Preview) - User จะเห็นแบบนี้ */}
                          <div
                            style={{
                              background: "#f9f9f9",
                              padding: "10px 15px",
                              borderRadius: "8px",
                              border: "1px dashed #d9d9d9",
                            }}
                          >
                            <Form.Item
                              shouldUpdate={(prev, curr) =>
                                prev.form_fields?.[name]?.key !==
                                  curr.form_fields?.[name]?.key ||
                                prev.form_fields?.[name]?.label !==
                                  curr.form_fields?.[name]?.label
                              }
                              style={{ marginBottom: 0 }}
                            >
                              {({ getFieldValue }) => {
                                const type =
                                  getFieldValue(["form_fields", name, "key"]) ||
                                  "text";
                                const label =
                                  getFieldValue([
                                    "form_fields",
                                    name,
                                    "label",
                                  ]) || "ตัวอย่างคำถาม";

                                return (
                                  <div>
                                    <Text
                                      type="secondary"
                                      style={{
                                        fontSize: "12px",
                                        marginBottom: 5,
                                        display: "block",
                                      }}
                                    >
                                      มุมมองผู้ใช้งาน (Preview):
                                    </Text>
                                    <div
                                      style={{
                                        opacity: 0.7,
                                        pointerEvents: "none",
                                      }}
                                    >
                                      {" "}
                                      {/* ทำให้กดไม่ได้ แค่โชว์ */}
                                      <Text
                                        strong
                                        style={{
                                          marginBottom: 5,
                                          display: "block",
                                        }}
                                      >
                                        {label} :
                                      </Text>
                                      {type === "text" && (
                                        <Input placeholder="คำตอบของคุณ..." />
                                      )}
                                      {type === "textarea" && (
                                        <Input.TextArea
                                          rows={2}
                                          placeholder="กรอกรายละเอียด..."
                                        />
                                      )}
                                      {type === "number" && (
                                        <Input
                                          type="number"
                                          placeholder="0"
                                          style={{ width: "100%" }}
                                        />
                                      )}
                                      {type === "date" && (
                                        <Input
                                          type="date"
                                          style={{ width: "100%" }}
                                        />
                                      )}
                                      {type === "checkbox" && (
                                        <Space>
                                          <CheckSquareOutlined />{" "}
                                          <span>{label || "ตัวเลือก"}</span>
                                        </Space>
                                      )}
                                    </div>
                                  </div>
                                );
                              }}
                            </Form.Item>
                          </div>
                        </Card>
                      ))}

                      {/* ปุ่มเพิ่ม */}
                      <Form.Item style={{ marginTop: 10 }}>
                        <Dropdown
                          menu={{ items: addFieldMenu }}
                          trigger={["click"]}
                        >
                          <Button
                            type="dashed"
                            block
                            size="large"
                            icon={<PlusOutlined />}
                            style={{ height: "50px" }}
                          >
                            เพิ่มหัวข้อคำถามใหม่{" "}
                            <DownOutlined
                              style={{ fontSize: "12px", marginLeft: 5 }}
                            />
                          </Button>
                        </Dropdown>
                      </Form.Item>
                    </div>
                  );
                }}
              </Form.List>
            </Card>

            {/* ปุ่มควบคุมหน้า 2 */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 20,
              }}
            >
              <Button
                size="large"
                onClick={handleBack}
                icon={<ArrowLeftOutlined />}
              >
                ย้อนกลับ
              </Button>
              <Button
                type="primary"
                htmlType="button"
                size="large"
                loading={saving}
                onClick={handleSubmit}
                className="primary-gradient-btn"
              >
                {isEdit ? "บันทึกการแก้ไข" : "ยืนยันการสร้าง"}
              </Button>
            </div>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default PetitionFullAccess;
