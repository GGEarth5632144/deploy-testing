import type { userinterface } from './User';
import type { ClubInterface } from './Club';
import type { IPetitionAttachment } from './PetitionAttachment';


export interface IActivity {
    ID?: number;
    CreatedAt?: string;
    UpdatedAt?: string;
    DeletedAt?: string | null;

    register_open_at: string;
    register_close_at: string;

    location: string;

    max_participants: number;
    current_participants: number;

    visibility_status: string;

    name: string;
    budget: number;

    // User (คนสร้างกิจกรรม)
    created_by_id: number;
    user?: userinterface;

    // Club (กิจกรรมของชมรมไหน)
    club_id: number;
    club?: ClubInterface;

    // Attachment
    attachment_id?: number | null; // ใช้ number | null หากเป็น Optional
    petition_attachment?: IPetitionAttachment;
}


export interface ICreateActivity {
    register_open_at: string;
    register_close_at: string;
    location: string;
    max_participants: number;
    visibility_status: string;

    created_by_id: number; // ID ผู้สร้าง (ถ้าไม่ได้ดึงจาก JWT)
    club_id: number;
    attachment_id?: number | null;
}


// --- API Response Structures ---

export interface IActivityResponse {
    data: IActivity;
}

export interface IActivityListResponse {
    data: IActivity[];
}