import type { PetitionInterface } from "./Petition";
import type { userinterface } from "./User"; // ต้องมีไฟล์ User.ts
export interface PetitionLogInterface {
    id?: number;
    action: string;
    note?: string;

    // Foreign Keys (snake_case ตาม JSON tag ของ Go)
    user_id: number;
    petition_id: number;

    // Relations (Object)
    user?: userinterface;
    petition?: PetitionInterface;
}