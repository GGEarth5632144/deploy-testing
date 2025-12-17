import type { FormInterface } from "../../../Interface/Form";
import axios from "axios";

const apiUrl = import.meta.env.DEV ? "http://localhost:8080" : "/api";

function authHeader() {
  const token = localStorage.getItem("token");
  return {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  };
}

// -------------------------------------------
// 1. GET ALL (ดึงแบบฟอร์มทั้งหมด)
// Backend: GET /forms
// -------------------------------------------
async function GetAllForms() {
  return await axios
    .get(`${apiUrl}/forms`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 2. GET BY ID (ดึงแบบฟอร์มตาม ID)
// Backend: GET /form/:id
// -------------------------------------------
async function GetFormById(id: number | string) {
  return await axios
    .get(`${apiUrl}/form/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 3. CREATE (สร้างแบบฟอร์มใหม่)
// Backend: POST /form
// -------------------------------------------
async function CreateForm(data: FormInterface) {
  return await axios
    .post(`${apiUrl}/form`, data, authHeader()) // POST ต้องส่ง data ไปด้วย
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 4. UPDATE (แก้ไขแบบฟอร์ม)
// Backend: PUT /form/:id
// -------------------------------------------
async function UpdateForm(id: number | string, data: FormInterface) {
  return await axios
    .put(`${apiUrl}/form/${id}`, data, authHeader()) // PUT ต้องส่งทั้ง URL ID และ Body Data
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 5. DELETE (ลบแบบฟอร์ม)
// Backend: DELETE /form/:id
// -------------------------------------------
async function DeleteForm(id: number | string) {
  return await axios
    .delete(`${apiUrl}/form/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

export { 
  GetAllForms,
  GetFormById,
  CreateForm,
  UpdateForm,
  DeleteForm
};