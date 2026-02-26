export type QuestionType = 'text' | 'textarea' | 'radio' | 'checkbox' | 'select' | 'number' | 'date';

export interface Question {
  id: string;
  type: QuestionType;
  label: string;
  required: boolean;
  options?: string[];
  placeholder?: string;
}

export interface FormRow {
  id: number;
  public_id: string;
  edit_token: string;
  title: string;
  description: string;
  questions: string;
  status: string;
  is_deleted: number;
  created_at: string;
  updated_at: string;
}

export interface ResponseRow {
  id: number;
  form_id: number;
  answers: string;
  ip_address: string;
  created_at: string;
}
