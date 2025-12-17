import type {
    IApproval,
    IApprovalListResponse,
    IApprovalResponse
} from '../../../Interface/Approval';

const BASE_URL = import.meta.env.DEV ? "http://localhost:8080" : "/api"; // ปรับตาม Base URL จริง (ไม่รวม /api หาก Gin Router อยู่ที่ root)

/** Payload สำหรับการอัปเดตสถานะ */
interface IUpdateStatusPayload {
    status_id: number; // ID ของ Status ใหม่ (เช่น 1=PENDING, 2=APPROVED, 3=REJECTED)
    comment?: string; // ข้อความแสดงความคิดเห็นในการอนุมัติ/ปฏิเสธ (Optional)
}

/** Service Layer สำหรับการจัดการ Activity Approvals */
export const ActivityApprovalService = {

    /** ดึงรายการคำขออนุมัติกิจกรรมทั้งหมด (GET /activity-approvals) */
    async getAllApprovals(token: string): Promise<IApproval[]> {
        const response = await fetch(`${BASE_URL}/activity-approvals`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`, // ต้องส่ง JWT Token ไปด้วย
            },
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch activity approvals');
        }

        const data: IApprovalListResponse = await response.json();
        return data.data;
    },

    /** อัปเดตสถานะของคำขออนุมัติกิจกรรม (PUT /activity-approval/:id/status) */
    async updateApprovalStatus(
        approvalId: number,
        payload: IUpdateStatusPayload,
        token: string
    ): Promise<IApproval> {

        // NOTE: Path สอดคล้องกับ router.PUT("/activity-approval/:id/status", ...) ใน main.go
        const response = await fetch(`${BASE_URL}/activity-approval/${approvalId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Failed to update status for ID ${approvalId}`);
        }

        const data: IApprovalResponse = await response.json();
        return data.data;
    },

    /** ดึงรายละเอียดคำขออนุมัติกิจกรรมด้วย ID (GET /activity-approvals/:id) */
    async getApprovalById(approvalId: number, token: string): Promise<IApproval> {

        const response = await fetch(`${BASE_URL}/activity-approvals/${approvalId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Approval with ID ${approvalId} not found`);
        }

        const data: IApprovalResponse = await response.json();
        return data.data;
    },

    async approveRequest(approvalId: number, comment: string, token: string): Promise<IApproval> {
        // สมมติว่า Status ID สำหรับ 'Approved' คือ 2
        return this.updateApprovalStatus(approvalId, { status_id: 2, comment }, token);
    },

    async rejectRequest(approvalId: number, comment: string, token: string): Promise<IApproval> {
        // สมมติว่า Status ID สำหรับ 'Rejected' คือ 3
        return this.updateApprovalStatus(approvalId, { status_id: 3, comment }, token);
    }
};