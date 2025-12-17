// === pages/LoginRegisterPage.tsx ===
import React, { useState } from "react";
import { Form, Input, Button, Checkbox, Modal, Spin } from "antd";
import { Signin, Signup } from "../../services/https/index";
import type { signupinterface } from "../../Interface/Singup";
import type { signininterface } from "../../Interface/Signin";
import sutpicture from "../../picture/DSC02078-2-scaled.jpg";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "./LoginRegisterPage.css";

const LoginPage: React.FC<{ onLogin: (token: string) => void }> = ({
  onLogin,
}) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formAnimation, setFormAnimation] = useState("fade-in");
  const [policyVisible, setPolicyVisible] = useState(false);
  const [hasOpenedPolicy, setHasOpenedPolicy] = useState(false);
  const [agree, setAgree] = useState(false);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // === Handler: Login ===
  const onLoginFinish = async (values: signininterface) => {
    setLoading(true); // เริ่มโหลด
    const res = await Signin(values);

    if (res?.status === 200 && res.data?.token) {
      onLogin(res.data.token);
      toast.success("เข้าสู่ระบบสำเร็จ 🎉", {
        position: "top-right",
        autoClose: 2000,
        theme: "colored",
      });
      navigate("/", { replace: true });
      return;
    } else {
      toast.error("อีเมลหรือรหัสผ่านไม่ถูกต้อง ❌", {
        position: "top-right",
        autoClose: 2000,
        theme: "colored",
      });
    }
    setLoading(false); // หยุดโหลด
    setIsLogin(true);
  };

  // === Handler: Register ===
  const onRegisterFinish = async (values: signupinterface) => {
    const payload = {
      username: values.username,
      email: values.email,
      password: values.password,
      firstname: "",
      lastname: "",
      age: 0,
      birthday: new Date().toISOString(),
      gender_id: 1,
    };

    const res = await Signup(payload);

    if (res?.status === 201) {
      toast.success("สมัครสมาชิกสำเร็จ 🎉 กรุณาเข้าสู่ระบบ", {
        position: "top-right",
        autoClose: 2000,
        theme: "colored",
      });
      setIsLogin(true);
    } else {
      toast.error("สมัครสมาชิกไม่สำเร็จ ❌", {
        position: "top-right",
        autoClose: 2000,
        theme: "colored",
      });
    }
  };
  return (
    <>
      {loading && (
        <div className="loading-overlay">
          <Spin size="large" tip="กำลังเข้าสู่ระบบ..." />
        </div>
      )}
      {/* === Policy Modal === */}
      <Modal
        title="Terms & Policy"
        open={policyVisible}
        footer={null}
        onCancel={() => {
          setPolicyVisible(false);
          setHasOpenedPolicy(true); // ผู้ใช้เปิดอ่านแล้ว → ติ๊ก checkbox ได้
        }}
      >
        <p>
          <strong>1. การเก็บรวบรวมข้อมูลส่วนบุคคล</strong>
        </p>
        <p>
          ระบบ SUT-CLUB จะทำการเก็บข้อมูลส่วนบุคคลที่จำเป็น เช่น ชื่อผู้ใช้
          อีเมล รหัสผ่าน เพศ และข้อมูลอื่น ๆ ที่ผู้ใช้งานระบุ
          เพื่อใช้ในการสร้างบัญชี ยืนยันตัวตน และให้บริการฟังก์ชันต่าง ๆ
          ภายในระบบ
        </p>

        <p>
          <strong>2. วัตถุประสงค์ในการใช้งานข้อมูล</strong>
        </p>
        <p>
          ข้อมูลของผู้ใช้งานจะถูกใช้เพื่อเข้าสู่ระบบ เข้าร่วมกิจกรรมชมรม
          บันทึกประวัติการเข้าร่วม และเพื่อปรับปรุงประสบการณ์การใช้งาน
          รวมถึงการพัฒนา ฟีเจอร์ใหม่ที่เกี่ยวข้องกับการบริหารจัดการชมรม
        </p>

        <p>
          <strong>3. การเปิดเผยข้อมูลต่อบุคคลภายนอก</strong>
        </p>
        <p>
          ระบบจะไม่นำข้อมูลของผู้ใช้งานไปเปิดเผยแก่บุคคลภายนอก
          ยกเว้นกรณีได้รับความยินยอมจากผู้ใช้งาน หรือเป็นไปตามข้อกำหนดทางกฎหมาย
          หรือเพื่อประโยชน์ด้านความปลอดภัยของระบบ
        </p>

        <p>
          <strong>4. ความปลอดภัยของข้อมูล</strong>
        </p>
        <p>
          ข้อมูลจะถูกจัดเก็บและป้องกันด้วยมาตรการความปลอดภัยที่เหมาะสม
          เพื่อป้องกันการเข้าถึง การเปลี่ยนแปลง
          หรือการเปิดเผยข้อมูลโดยไม่ได้รับอนุญาต
          ผู้ใช้งานควรรักษาข้อมูลบัญชีของตน เช่น รหัสผ่าน ให้ปลอดภัยอยู่เสมอ
        </p>

        <p>
          <strong>5. สิทธิของผู้ใช้งาน</strong>
        </p>
        <p>
          ผู้ใช้งานมีสิทธิ์ในการเข้าถึง แก้ไข หรือร้องขอให้ลบข้อมูลส่วนตัวของตน
          ผ่านช่องทางที่ระบบจัดเตรียมไว้ หากพบปัญหาเกี่ยวกับข้อมูลส่วนบุคคล
          ผู้ใช้งานสามารถติดต่อผู้ดูแลระบบเพื่อดำเนินการได้
        </p>

        <p>
          <strong>6. การยอมรับนโยบาย</strong>
        </p>
        <p>
          เมื่อผู้ใช้งานกด สมัครสมาชิก ถือว่าผู้ใช้งานได้อ่าน ทำความเข้าใจ
          และยอมรับข้อตกลงและนโยบายทั้งหมดที่ระบุไว้ในเอกสารฉบับนี้แล้ว
        </p>
      </Modal>

      <div className="login-container">
        {/* === Left Panel === */}
        <div className="login-left">
          <div className={`form-box ${formAnimation}`}>
            <h1 style={{ fontSize: "26px" }}>
              {isLogin ? "Welcome to SUT-CLUB" : "Get Started Now"}
            </h1>

            {isLogin ? (
              <>
                {/* === Login Form === */}
                <Form layout="vertical" onFinish={onLoginFinish}>
                  <Form.Item
                    name="email"
                    label="Email"
                    rules={[{ required: true, message: "กรุณากรอกอีเมล" }]}
                  >
                    <Input placeholder="Enter your email" />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    label="Password"
                    rules={[{ required: true, message: "กรุณากรอกรหัสผ่าน" }]}
                  >
                    <Input.Password placeholder="Enter your password" />
                  </Form.Item>

                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    loading={loading}
                  >
                    Sign In
                  </Button>
                </Form>

                <p style={{ marginTop: 20 }}>
                  Don't have an account?{" "}
                  <span
                    onClick={() => {
                      setFormAnimation("fade-out");
                      setTimeout(() => {
                        setIsLogin(false);
                        setFormAnimation("fade-in");
                      }, 300); // เวลาเดียวกับ animation 0.3s
                    }}
                    style={{ color: "#1677ff", cursor: "pointer" }}
                  >
                    Register
                  </span>
                </p>
              </>
            ) : (
              <>
                {/* === Register Form === */}
                <Form layout="vertical" onFinish={onRegisterFinish}>
                  <Form.Item
                    name="username"
                    label="Username"
                    rules={[{ required: true, message: "กรุณากรอกชื่อ" }]}
                  >
                    <Input placeholder="Enter your name" />
                  </Form.Item>

                  <Form.Item
                    name="email"
                    label="Email address"
                    rules={[{ required: true, message: "กรุณากรอกอีเมล" }]}
                  >
                    <Input placeholder="Enter your email" />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    label="Password"
                    rules={[{ required: true, message: "กรุณากรอกรหัสผ่าน" }]}
                  >
                    <Input.Password placeholder="Enter a password" />
                  </Form.Item>

                  <Form.Item
                    name="confirm"
                    label="Confirm Password"
                    dependencies={["password"]}
                    rules={[
                      { required: true, message: "กรุณากรอกยืนยันรหัสผ่าน" },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue("password") === value) {
                            return Promise.resolve();
                          }
                          return Promise.reject(new Error("รหัสผ่านไม่ตรงกัน"));
                        },
                      }),
                    ]}
                  >
                    <Input.Password placeholder="Confirm password" />
                  </Form.Item>

                  <Form.Item
                    name="agree"
                    valuePropName="checked"
                    rules={[
                      { required: true, message: "ต้องยอมรับเงื่อนไขก่อน" },
                    ]}
                  >
                    <Checkbox
                      checked={agree}
                      onChange={(e) => {
                        const checked = e.target.checked;

                        setAgree(checked);

                        // ถ้ายังไม่เคยเปิด policy และนี่คือการ "ติ๊ก"
                        if (checked && !hasOpenedPolicy) {
                          setPolicyVisible(true); // เด้ง modal
                          setHasOpenedPolicy(true); // บันทึกว่าเคยเปิดแล้ว
                        }
                      }}
                    >
                      I agree to the{" "}
                      <span
                        style={{ color: "#1677ff", cursor: "pointer" }}
                        onClick={(e) => {
                          e.stopPropagation(); // กันไม่ให้ checkbox ทำงาน
                          setPolicyVisible(true); // เปิด modal ตอนไปกดลิงก์
                          setHasOpenedPolicy(true); // ถือว่าเปิดแล้ว
                        }}
                      >
                        terms & policy
                      </span>
                    </Checkbox>
                  </Form.Item>

                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    style={{
                      backgroundColor: "#4a7c59",
                      borderColor: "#4a7c59",
                    }}
                  >
                    Sign up
                  </Button>
                </Form>

                <p style={{ marginTop: 20 }}>
                  Already have an account?{" "}
                  <span
                    onClick={() => {
                      setFormAnimation("fade-out");
                      setTimeout(() => {
                        setIsLogin(true);
                        setFormAnimation("fade-in");
                      }, 300);
                    }}
                    style={{ color: "#1677ff", cursor: "pointer" }}
                  >
                    Sign in
                  </span>
                </p>
              </>
            )}
          </div>
        </div>

        {/* === Right Panel (Image) === */}
        <div
          className="login-right"
          style={{ backgroundImage: `url(${sutpicture})` }}
        ></div>
      </div>
    </>
  );
};

export default LoginPage;
