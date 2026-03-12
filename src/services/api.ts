const BASE_URL = "https://69080b1eb49bea95fbf23575.mockapi.io/api/v1";

export const api = {
  // Foydalanuvchini olish
  async getUser(uid: string) {
    const res = await fetch(`${BASE_URL}/users?uid=${uid}`);
    const data = await res.json();
    return data[0] || null;
  },

  // Yangi foydalanuvchi yaratish
  async createUser(userData: any) {
    const res = await fetch(`${BASE_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    return res.json();
  },

  // Todo qo'shish
  async addTodo(todo: any) {
    const res = await fetch(`${BASE_URL}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(todo),
    });
    return res.json();
  }
};