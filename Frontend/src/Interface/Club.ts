import type { ClubTypeInterface } from "./ClubType";
import type { userinterface } from "./User";

export interface ClubInterface {
    ID?: number;
    club_name?: string;
    description?: string;
    established?: string | Date; // Backend sends time string, Frontend sends Date
    member_count?: number;
    status_id?: number;
    status?: any; // Define StatusInterface if needed
    clubtype_id?: number;
    club_type?: ClubTypeInterface;
    advisor_id?: number;
    advisor?: userinterface;
    logo?: string;
}
