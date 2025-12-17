export interface FormInterface {
    id?: number;
    name: string;        
    form_data: string;   // หรือ form_data (แล้วแต่ JSON ที่ backend ส่งมา)
}