import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Role = 'ngo' | 'corporate' | 'admin' | 'ai_assistant' | null;

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AuthState {
  role: Role;
  user_id: string | null;
  user_name: string | null;
  prev_role: Role;
  ai_messages: Message[];
  setAuth: (role: Role, user_id?: string | null, user_name?: string | null) => void;
  setRole: (role: Role) => void;
  setPrevRole: (role: Role) => void;
  addMessage: (message: Message) => void;
  clearMessages: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      role: null,
      user_id: null,
      user_name: null,
      prev_role: null,
      ai_messages: [],
      setAuth: (role, user_id = null, user_name = null) =>
        set({ role, user_id, user_name }),
      setRole: (role) => set({ role }),
      setPrevRole: (role) => set({ prev_role: role }),
      addMessage: (message) =>
        set((state) => ({ ai_messages: [...state.ai_messages, message] })),
      clearMessages: () => set({ ai_messages: [] }),
      logout: () =>
        set({ role: null, user_id: null, user_name: null, prev_role: null, ai_messages: [] }),
    }),
    {
      name: 'cleanchain-auth-storage',
    }
  )
);
