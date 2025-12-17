import type { userinterface } from './User';
import type { IActivity } from './Activity'; 
import type { IPetitionAttachment } from './PetitionAttachment';
import type { StatusInterface } from './Status'; 


export interface IApproval {
    ID?: number;
    CreatedAt?: string;
    UpdatedAt?: string;
    DeletedAt?: string | null;

    approve_at: string; 
    comment: string;

    // User (Foreign Key)
    user_id: number;
    user?: userinterface; 

    // Activity (Foreign Key)
    activity_id: number;
    activity?: IActivity; 

    // Attachment (Foreign Key)
    attachment_id: number;
    petition_attachment?: IPetitionAttachment;

    // Status (Foreign Key)
    status_id: number;
    status?: StatusInterface; 
}


export interface IUpdateActivityStatus {
    status: string; 
}

// --- API Response Structures ---
export interface IApprovalResponse {
    data: IApproval;
}

export interface IApprovalListResponse {
    data: IApproval[];
}