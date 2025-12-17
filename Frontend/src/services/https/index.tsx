import type { userinterface } from "../../Interface/User";
import type { signininterface } from "../../Interface/Signin";
import type { ClubInterface } from "../../Interface/Club";
import type { ClubTypeInterface } from "../../Interface/ClubType";
import type { ClubMemberInterface } from "../../Interface/ClubMember";
import type { IApproval } from "../../Interface/Approval";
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

async function Signin(data: userinterface) {
  return await axios
    .post(`${apiUrl}/signin`, data)
    .then((res) => res)
    .catch((e) => e.response);
}

async function Signup(data: signininterface) {
  return await axios
    .post(`${apiUrl}/signup`, data)
    .then((res) => res)
    .catch((e) => e.response);
}

async function Getgender() {
  return await axios
    .get(`${apiUrl}/genders`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function GetuserAll() {
  return await axios
    .get(`${apiUrl}/users`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function Getuserbyemail(email: string) {
  return await axios
    .get(`${apiUrl}/user/email/${email}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function Getuserbyid(id: string) {
  return await axios
    .get(`${apiUrl}/user/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function Updateuserbyid(id: string, data: userinterface) {
  return await axios
    .put(`${apiUrl}/user/${id}`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function Updateuserbyemail(email: string, data: userinterface) {
  return await axios
    .put(`${apiUrl}/user/email/${email}`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function Deleteuserbyid(id: string) {
  return await axios
    .delete(`${apiUrl}/user/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function Createuser(data: userinterface) {
  return await axios
    .post(`${apiUrl}/signup`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// Club API
async function GetClubs() {
  return await axios
    .get(`${apiUrl}/clubs`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function GetClubById(id: string) {
  return await axios
    .get(`${apiUrl}/club/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function CreateClub(data: ClubInterface) {
  return await axios
    .post(`${apiUrl}/club`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function UpdateClub(id: string, data: ClubInterface) {
  return await axios
    .put(`${apiUrl}/club/${id}`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function DeleteClub(id: string) {
  return await axios
    .delete(`${apiUrl}/club/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// ClubType API
async function GetClubTypes() {
  return await axios
    .get(`${apiUrl}/clubtypes`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function CreateClubType(data: ClubTypeInterface) {
  return await axios
    .post(`${apiUrl}/clubtype`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function UpdateClubType(id: string, data: ClubTypeInterface) {
  return await axios
    .put(`${apiUrl}/clubtype/${id}`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function DeleteClubType(id: string) {
  return await axios
    .delete(`${apiUrl}/clubtype/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// ClubMember API
async function GetClubMembers(clubID: string) {
  return await axios
    .get(`${apiUrl}/clubmembers/${clubID}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function GetUserClubs(userID: string) {
  return await axios
    .get(`${apiUrl}/user-clubs/${userID}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function UpdateClubMember(id: string, data: any) {
  return await axios
    .put(`${apiUrl}/clubmember/${id}`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function JoinClub(data: { club_id: number; user_id: number; student_card_id: string; name: string }) {
  return await axios
    .post(`${apiUrl}/join-club`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function CheckMembership(clubID: string, userID: string) {
  return await axios
    .get(`${apiUrl}/is-member/${clubID}/${userID}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function LeaveClub(clubID: string, userID: string) {
  return await axios
    .delete(`${apiUrl}/leave-club/${clubID}/${userID}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// Activity Log API
async function GetRecentActivities() {
  return await axios
    .get(`${apiUrl}/activities`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// Club Edit Request API
async function CreateEditRequest(data: any) {
  return await axios
    .post(`${apiUrl}/club-edits`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function ListEditRequests(status?: string, clubID?: string) {
  const params = new URLSearchParams();
  if (status) params.append("status", status);
  if (clubID) params.append("club_id", clubID);

  return await axios
    .get(`${apiUrl}/club-edits?${params.toString()}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function ApproveEditRequest(id: string) {
  return await axios
    .put(`${apiUrl}/club-edits/${id}/approve`, {}, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function RejectEditRequest(id: string, reason: string) {
  return await axios
    .put(`${apiUrl}/club-edits/${id}/reject`, { reason }, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// Club Creation Request API
async function CreateClubRequest(data: any) {
  return await axios
    .post(`${apiUrl}/club-request`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function GetClubRequests() {
  return await axios
    .get(`${apiUrl}/club-requests`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function ApproveClubRequest(id: string) {
  return await axios
    .put(`${apiUrl}/club-request/${id}/approve`, {}, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function RejectClubRequest(id: string, reason: string) {
  return await axios
    .put(`${apiUrl}/club-request/${id}/reject`, { reason }, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// Chat API
async function GetMyChannels() {
  return await axios
    .get(`${apiUrl}/channels`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function GetChannelsByClub(clubID: string) {
  return await axios
    .get(`${apiUrl}/club-channels/${clubID}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function CreateChannel(data: any) {
  return await axios
    .post(`${apiUrl}/channel`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function GetMessages(channelID: string) {
  return await axios
    .get(`${apiUrl}/messages/${channelID}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function CreateMessage(data: FormData) {
  const token = localStorage.getItem("token");
  return await axios
    .post(`${apiUrl}/message`, data, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
    })
    .then((res) => res)
    .catch((e) => e.response);
}

async function UpdateMessage(id: string, data: any) {
  return await axios
    .put(`${apiUrl}/message/${id}`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function DeleteMessage(id: string) {
  return await axios
    .delete(`${apiUrl}/message/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function GetMyClubRequests(userId: string) {
  return await axios
    .get(`${apiUrl}/my-club-requests/${userId}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// Activity Approval API
interface IUpdateStatusPayload {
  status_id: number;
  comment?: string;
}

// GET /activity-approvals (READ - List All)
async function GetAllApprovals() {
  return await axios
    .get(`${apiUrl}/activity-approvals`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// GET /activity-approvals/:id (READ - Detail)
async function GetApprovalById(id: string) {
  return await axios
    .get(`${apiUrl}/activity-approvals/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// PUT /activity-approval/:id/status (UPDATE - Status)
async function UpdateApprovalStatus(id: string, payload: IUpdateStatusPayload) {
  return await axios
    .put(`${apiUrl}/activity-approval/${id}/status`, payload, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

// Helper Functions for Status Update
async function ApproveRequest(id: string, comment: string) {
  // สมมติว่า Status ID สำหรับ 'Approved' คือ 2
  const payload: IUpdateStatusPayload = { status_id: 2, comment: comment };
  return UpdateApprovalStatus(id, payload);
}

async function RejectRequest(id: string, comment: string) {
  // สมมติว่า Status ID สำหรับ 'Rejected' คือ 3
  const payload: IUpdateStatusPayload = { status_id: 3, comment: comment };
  return UpdateApprovalStatus(id, payload);
}

// Admin Chat Management
async function UpdateChannel(id: string, data: any) {
  return await axios
    .put(`${apiUrl}/channel/${id}`, data, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function DeleteChannel(id: string) {
  return await axios
    .delete(`${apiUrl}/channel/${id}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function GetAdminMessages(channelID: string) {
  return await axios
    .get(`${apiUrl}/admin/messages/${channelID}`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

async function UploadImage(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return await axios
    .post(`${apiUrl}/upload`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        // Authorization header is needed if backend requires it. 
        // Even if public, consistent auth is good.
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
    .then((res) => res)
    .catch((e) => e.response);
}



async function GetMe() {
  return await axios
    .get(`${apiUrl}/me`, authHeader())
    .then((res) => res)
    .catch((e) => e.response);
}

export {
  Signup,
  Signin,
  GetMe,
  Getgender,
  GetuserAll,
  Getuserbyid,
  Updateuserbyid,
  Deleteuserbyid,
  Createuser,
  Getuserbyemail,
  Updateuserbyemail,
  GetClubs,
  GetClubById,
  CreateClub,
  UpdateClub,
  DeleteClub,
  GetClubTypes,
  CreateClubType,
  UpdateClubType,
  DeleteClubType,
  GetClubMembers,
  GetUserClubs,
  UpdateClubMember,
  JoinClub,
  CheckMembership,
  LeaveClub,
  GetRecentActivities,
  CreateEditRequest,
  ListEditRequests,
  ApproveEditRequest,
  RejectEditRequest,
  CreateClubRequest,
  GetClubRequests,
  ApproveClubRequest,
  RejectClubRequest,
  GetMyClubRequests,
  GetMyChannels,
  GetChannelsByClub,
  CreateChannel,
  GetMessages,
  CreateMessage,
  UpdateMessage,
  DeleteMessage,
  UpdateChannel,
  DeleteChannel,
  GetAdminMessages,
  GetAllApprovals,
  GetApprovalById,
  UpdateApprovalStatus,
  ApproveRequest,
  RejectRequest,
  UploadImage,
};
