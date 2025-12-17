import type { PetitionTypeInterface } from "../Interface/PetitionType";
import type { FormInterface } from "../Interface/Form";

export interface PetitionInterface {
    id?: number;
    title: string;
    detail: string;

    // Foreign Keys
    petition_type_id: number;
    form_id: number;

    // Relations (Backend Preload มาแค่ 2 ตัวนี้)
    petition_type?: PetitionTypeInterface;
    form?: FormInterface;
}