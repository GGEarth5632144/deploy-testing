// === Profile.tsx ===
import React, { useEffect, useState } from "react";
import { Form, Input, DatePicker, Select, Spin, InputNumber } from "antd";
import dayjs from "dayjs";
import type { userinterface } from "../Interface/User";
import { Getuserbyemail, Updateuserbyemail } from "../services/https";
import { toast } from "react-toastify";
import "./profile.css";

const Profile: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  const email = localStorage.getItem("email");

  // === โหลดข้อมูลผู้ใช้ ===
  useEffect(() => {
    const fetchData = async () => {
      if (!email) return;
      try {
        const res = await Getuserbyemail(email);
        if (res?.data) {
          form.setFieldsValue({
            username: res.data.username,
            firstname: res.data.firstname,
            lastname: res.data.lastname,
            email: res.data.email,
            age: res.data.age,
            birthday: res.data.birthday ? dayjs(res.data.birthday) : null,
            gender_id: Number(res.data.gender_id),
            role_id: Number(res.data.role_id),
          });
        }
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [email, form]);

  // === เมื่อกดปุ่ม "ยืนยันการเปลี่ยนแปลง" ===
  const onFinish = async (values: userinterface) => {
    if (!email) return;

    setSaving(true);

    const payload: userinterface = {
      username: values.username,
      firstname: values.firstname,
      lastname: values.lastname,
      email: values.email,
      age: Number(values.age),
      birthday: values.birthday
        ? dayjs(values.birthday).toISOString()
        : undefined,
      gender_id: Number(values.gender_id),
      role_id: Number(values.role_id),
    };

    console.log("PAYLOAD >>>", payload);

    try {
      const res = await Updateuserbyemail(email, payload);

      if (res.status === 200) {
        toast.success("อัปเดตข้อมูลสำเร็จ 🎉", {
          position: "top-right",
          autoClose: 2000,
          theme: "colored",
        });
      } else {
        toast.error("อัปเดตไม่สำเร็จ ❌", {
          position: "top-right",
          autoClose: 2000,
          theme: "colored",
        });
      }
    } catch {
      toast.error("เกิดข้อผิดพลาดในการอัปเดต ⚠️", {
        position: "top-right",
        autoClose: 2000,
        theme: "colored",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          height: "60vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <Spin size="large" />
        <div style={{ fontSize: 16, color: "#555" }}>
          กำลังโหลดข้อมูลโปรไฟล์...
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "40px 80px" }}>
      <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 30 }}>
        ข้อมูลโปรไฟล์ผู้ใช้
      </h1>

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        style={{ maxWidth: 600 }}
      >
        <Form.Item label="Username" name="username">
          <Input />
        </Form.Item>

        <Form.Item label="ชื่อจริง" name="firstname">
          <Input />
        </Form.Item>

        <Form.Item label="นามสกุล" name="lastname">
          <Input />
        </Form.Item>

        <Form.Item label="อีเมล" name="email">
          <Input disabled />
        </Form.Item>

        <Form.Item label="อายุ" name="age">
          <InputNumber
            style={{ width: "100%" }}
            min={0}
            max={120}
            parser={(value) => Number(value?.replace(/\D/g, ""))}
          />
        </Form.Item>

        <Form.Item label="วันเกิด" name="birthday">
          <DatePicker style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item label="เพศ" name="gender_id">
          <Select
            options={[
              { value: 1, label: "ชาย" },
              { value: 2, label: "หญิง" },
            ]}
          />
        </Form.Item>

        <Form.Item label="สิทธิ์การใช้งาน (Role)" name="role_id">
          <Select
            disabled
            options={[
              { value: 1, label: "Staff" },
              { value: 2, label: "User" },
              { value: 3, label: "Admin" },
              { value: 4, label: "Clubmember" },
              { value: 5, label: "Clubadmin" },
            ]}
          />
        </Form.Item>

        <button
          type="submit"
          disabled={saving}
          className={`submit-btn ${saving ? "saving" : ""}`}
        >
          {saving ? "กำลังบันทึก..." : "ยืนยันการเปลี่ยนแปลง"}
        </button>
      </Form>
    </div>
  );
};

export default Profile;
