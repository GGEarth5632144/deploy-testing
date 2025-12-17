import type { PetitionTypeInterface } from "../../../Interface/PetitionType";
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
// 1. GET ALL (ดึงประเภทคำร้องทั้งหมด)
// Backend: GET /petition_types
// -------------------------------------------
async function GetAllPetitionTypes() {
  return await axios
    .get(`${apiUrl}/petition_types`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 2. GET BY ID (ดึงประเภทคำร้องตาม ID)
// Backend: GET /petition_type/:id
// -------------------------------------------
async function GetPetitionTypeById(id: number | string) {
  return await axios
    .get(`${apiUrl}/petition_type/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 3. CREATE (สร้างประเภทคำร้องใหม่)
// Backend: POST /petition_type
// -------------------------------------------
async function CreatePetitionType(data: PetitionTypeInterface) {
  return await axios
    .post(`${apiUrl}/petition_type`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 4. UPDATE (แก้ไขประเภทคำร้อง)
// Backend: PUT /petition_type/:id
// -------------------------------------------
async function UpdatePetitionType(id: number | string, data: PetitionTypeInterface) {
  return await axios
    .put(`${apiUrl}/petition_type/${id}`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 5. DELETE (ลบประเภทคำร้อง)
// Backend: DELETE /petition_type/:id
// -------------------------------------------
async function DeletePetitionType(id: number | string) {
  return await axios
    .delete(`${apiUrl}/petition_type/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

export {
  GetAllPetitionTypes,
  GetPetitionTypeById,
  CreatePetitionType,
  UpdatePetitionType,
  DeletePetitionType,
};