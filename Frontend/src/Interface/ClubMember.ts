import type { userinterface } from "./User";
import type { ClubInterface } from "./Club";

export interface ClubMemberInterface {
    ID?: number;
    club_id?: number;
    club?: ClubInterface;
    user_id?: number;
    user?: userinterface;
    position?: string;
    student_card_id?: string;
    name?: string;
}
