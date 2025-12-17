import type { userinterface } from './User'; 
import type { ClubInterface } from './Club'; 
import type { PetitionInterface } from './Petition'; 
import type { IApproval } from './Approval'; 
import type { StatusInterface } from './Status'; 

export interface IPetitionAttachment {
    ID?: number;
    CreatedAt?: string;
    UpdatedAt?: string;
    DeletedAt?: string | null;

    form_data: string;

    // Attachment Field
    submitted_at: string; 

    // User
    user_id: number;
    user?: userinterface; 

    //  Club
    club_id: number;
    club?: ClubInterface; 

    // Petition
    petition_id: number;
    petition?: PetitionInterface;

    // Approval (Nullable)
    approval_id?: number | null; // ใช้ number | null สำหรับ Go's *uint
    approval?: IApproval;

    // Status
    status_id: number;
    status?: StatusInterface;
}

export interface ICreatePetitionAttachment {
    // Note: submitted_at ควรถูกสร้างโดย Backend
    user_id: number;
    club_id: number;
    petition_id: number;
    form_data: string;
}


// --- API Response Structures ---

export interface IPetitionAttachmentResponse {
    data: IPetitionAttachment;
}

export interface IPetitionAttachmentListResponse {
    data: IPetitionAttachment[];
}