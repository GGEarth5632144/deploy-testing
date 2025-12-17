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
// 1. GET ALL (ดึงสถานะทั้งหมด)
// Backend: GET /statuses
// -------------------------------------------
async function GetAllStatuses() {
  return await axios
    .get(`${apiUrl}/statuses`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// -------------------------------------------
// 2. GET BY ID (ดึงสถานะตาม ID)
// Backend: GET /status/:id
// -------------------------------------------
async function GetStatusById(id: number | string) {
  return await axios
    .get(`${apiUrl}/status/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

export { 
  GetAllStatuses, 
  GetStatusById 
};