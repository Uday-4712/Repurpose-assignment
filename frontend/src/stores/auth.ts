import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export interface User {
  id: number;
  email: string;
  name: string;
  createdAt: string;
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'));
  const user = ref<User | null>(
    localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null
  );

  function setAuth(newToken: string, newUser: User) {
    token.value = newToken;
    user.value = newUser;
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
  }

  function logout() {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  const isAuthenticated = computed(() => !!token.value);

  return {
    token,
    user,
    setAuth,
    logout,
    isAuthenticated,
  };
});

