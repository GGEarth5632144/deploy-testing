import type { genderinterface } from "./Gender";
import type { roleinterface } from "./Role";

export interface userinterface {
  ID?: number;
  id?: number;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;

  username?: string;
  firstname?: string;
  lastname?: string;
  email?: string;

  age?: number;
  birthday?: string;

  gender_id?: number;
  gender?: genderinterface;

  role_id?: number;
  role?: roleinterface;
}
