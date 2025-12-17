import type { userinterface } from "./User";
import type { ClubInterface } from "./Club";

export interface ActivityLogInterface {
    ID?: number;
    action?: string;
    description?: string;
    user_id?: number;
    user?: userinterface;
    club_id?: number;
    club?: ClubInterface;
    timestamp?: string;
}
