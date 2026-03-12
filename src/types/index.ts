// Foydalanuvchi ma'lumotlari
export interface IUser {
  id?: string;
  uid: string;
  firstName: string;
  lastName: string;
  age: number;
  weight: number;
  height: number;
  activityFactor: 1.2 | 1.3 | 1.6 | 1.7 | 1.9;
}

// Vazifalar (Todo)
export interface ITodo {
  id?: string;
  uid: string;
  task: string;
  isCompleted: boolean;
  isCustom: boolean;
}

// BMI Natijasi uchun tip
export interface IBMIResult {
  value: number;
  label: string;
  color: string;
  description: string;
}