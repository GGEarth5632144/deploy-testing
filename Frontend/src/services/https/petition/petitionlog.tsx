import type { PetitionLogInterface } from "../../../Interface/Petitionlog";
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
// 1. GET ALL LOGS (ดึง Log ทั้งหมดในระบบ)
// Backend: GET /petition_logs
// -------------------------------------------
async function GetAllPetitionLogs() {
  return await axios
    .get(`${apiUrl}/petition_logs`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 2. GET LOGS BY PETITION ID (ดึง Log ของคำร้องใบนี้)
// Backend: GET /petition_logs/by_petition/:petition_id
// *** อันนี้สำคัญมาก ใช้ตอนแสดง Timeline ***
// -------------------------------------------
async function GetLogsByPetitionId(petitionId: number | string) {
  return await axios
    .get(`${apiUrl}/petition_logs/by_petition/${petitionId}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 4. CREATE LOG (บันทึกประวัติการกระทำ)
// Backend: POST /petition_log
// -------------------------------------------
async function CreatePetitionLog(data: PetitionLogInterface) {
  return await axios
    .post(`${apiUrl}/petition_log`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

export {
  GetAllPetitionLogs,
  GetLogsByPetitionId,
  CreatePetitionLog,
};