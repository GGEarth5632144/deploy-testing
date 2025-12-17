import type { ICreatePetitionAttachment } from "../../../Interface/PetitionAttachment";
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

// ✅ ฟังก์ชันยิง API
export async function CreatePetitionSubmission(data: ICreatePetitionAttachment ) {
  return await axios
    .post(`${apiUrl}/petition-submissions`, data, authHeader()) // ⚠️ เช็ค URL Backend ให้ตรงกับ Router นะครับ
    .then((res) => res)
    .catch((e) => e.response);
}