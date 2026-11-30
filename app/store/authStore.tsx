import { create } from "zustand";
import { User } from "../service/authService";

type AuthState = {
  authUser: User | null;
  setAuthUser: (authUser: User | null) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  authUser: null,
  setAuthUser: (user: AuthState["authUser"]) => set({ authUser: user }),
}));
