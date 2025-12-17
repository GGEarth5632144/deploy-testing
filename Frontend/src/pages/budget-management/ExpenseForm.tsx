import React, { useEffect } from "react";
import { Modal, Form, Input, InputNumber, Select } from "antd";

interface ExpenseFormProps {
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: any) => void;
  initialData?: any;
  activityName: string;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({
  open,
  onCancel,
  onSubmit,
  initialData,
  activityName,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (initialData) form.setFieldsValue(initialData);
    else form.resetFields();
  }, [initialData]);

  return (
    <Modal
      title={initialData ? "แก้ไขรายการค่าใช้จ่าย" : "บันทึกรายการค่าใช้จ่าย"}
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      okText={initialData ? "บันทึกการแก้ไข" : "บันทึกรายการ"}
      cancelText="ยกเลิก"
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item label="ชื่อกิจกรรม">
          <Input disabled value={activityName} />
        </Form.Item>

        <Form.Item
          name="name"
          label="ชื่อรายการ"
          rules={[{ required: true, message: "กรุณาระบุชื่อรายการ" }]}
        >
          <Input placeholder="เช่น ค่าอาหารกลางวัน" />
        </Form.Item>

        <Form.Item
          name="category"
          label="หมวดหมู่"
          rules={[{ required: true, message: "กรุณาระบุหมวดหมู่" }]}
        >
          <Select
            placeholder="เลือกหมวดหมู่"
            options={[
              { value: "อาหารและเครื่องดื่ม", label: "อาหารและเครื่องดื่ม" },
              { value: "สถานที่", label: "สถานที่" },
              { value: "เดินทาง", label: "เดินทาง" },
              { value: "อุปกรณ์", label: "อุปกรณ์" },
              { value: "ค่าใช้จ่ายอื่นๆ", label: "ค่าใช้จ่ายอื่นๆ" },
            ]}
          />
        </Form.Item>

        <Form.Item
          name="amount"
          label="จำนวนเงิน (บาท)"
          rules={[{ required: true, message: "กรุณาระบุจำนวนเงิน" }]}
        >
          <InputNumber
            placeholder="เช่น 500"
            style={{ width: "100%" }}
            min={1}
          />
        </Form.Item>

        <Form.Item name="note" label="รายละเอียดเพิ่มเติม">
          <Input.TextArea placeholder="ข้อมูลเพิ่มเติม" rows={4} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ExpenseForm;
