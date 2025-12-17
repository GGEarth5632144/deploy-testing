import type { PetitionInterface } from "../../../Interface/Petition";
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
// 1. GET ALL (ดึงคำร้องทั้งหมด)
// Backend: GET /petitions
// -------------------------------------------
async function GetAllPetitions() {
  return await axios
    .get(`${apiUrl}/petitions`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 2. GET BY ID (ดึงคำร้องตาม ID)
// Backend: GET /petition/:id
// -------------------------------------------
async function GetPetitionById(id: number | string) {
  return await axios
    .get(`${apiUrl}/petition/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 3. CREATE (สร้างคำร้องใหม่)
// Backend: POST /petitions
// -------------------------------------------
async function CreatePetition(data: PetitionInterface) {
  return await axios
    .post(`${apiUrl}/petitions`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 4. UPDATE (แก้ไขคำร้อง)
// Backend: PUT /petition/:id
// -------------------------------------------
async function UpdatePetition(id: number | string, data: PetitionInterface) {
  return await axios
    .put(`${apiUrl}/petition/${id}`, data, authHeader()) // แนะนำ .patch (ส่วนใหญ่นิยมใช้ patch สำหรับแก้ไข)
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 5. DELETE (ลบคำร้อง)
// Backend: DELETE /petition/:id
// -------------------------------------------
async function DeletePetition(id: number | string) {
  return await axios
    .delete(`${apiUrl}/petition/${id}`, authHeader()) 
    .then((res) => res)
    .catch((e) => e.response);
}

export {
  GetAllPetitions,
  GetPetitionById,
  CreatePetition,
  UpdatePetition,
  DeletePetition,
};