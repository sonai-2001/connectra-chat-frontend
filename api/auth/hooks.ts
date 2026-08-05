import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../axiosinstance";
import { ENDPOINTS } from "../endpoints";
import { AUTH_KEYS } from "./key";
import type { RegisterPayload, LoginPayload, AuthResponse, AuthUser } from "./schema";
import { disconnectSocket } from "@/lib/socket";

// ─── useGetMe ─────────────────────────────────────────────────────────────────
/**
 * Fetches the currently logged-in user on app load.
 * Returns null silently if not authenticated (no redirect here).
 *
 * Usage:
 *   const { data: user, isLoading } = useGetMe();
 */
export const useGetMe = () => {
  return useQuery<AuthUser | null>({
    queryKey: AUTH_KEYS.ME,
    queryFn: async () => {
      try {
        const res = await axiosInstance.get<AuthResponse>(ENDPOINTS.AUTH.ME);
        return res.data.data;
      } catch {
        // 401 means not logged in — return null instead of throwing
        return null;
      }
    },
    staleTime: 5 * 60 * 1000, // cache for 5 min — don't refetch unnecessarily
    retry: false,              // don't retry on 401
  });
};

// ─── useLogin ─────────────────────────────────────────────────────────────────
/**
 * Mutation hook for logging in.
 * On success, updates the "me" cache with the returned user.
 *
 * Usage:
 *   const { mutate: login, isPending, isError, error } = useLogin();
 *   login({ email, password });
 */
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation<AuthUser, Error, LoginPayload>({
    mutationKey: AUTH_KEYS.LOGIN,
    mutationFn: async (payload: LoginPayload) => {
      const res = await axiosInstance.post<AuthResponse>(
        ENDPOINTS.AUTH.LOGIN,
        payload
      );
      return res.data.data;
    },
    onSuccess: (user) => {
      // Instantly populate the "me" cache — no extra network request needed
      queryClient.setQueryData(AUTH_KEYS.ME, user);
    },
  });
};

// ─── useRegister ──────────────────────────────────────────────────────────────
/**
 * Mutation hook for registering a new account.
 * On success, updates the "me" cache with the new user.
 *
 * Usage:
 *   const { mutate: register, isPending, isError } = useRegister();
 *   register({ name, username, email, password });
 */
export const useRegister = () => {
  const queryClient = useQueryClient();

  return useMutation<AuthUser, Error, RegisterPayload>({
    mutationKey: AUTH_KEYS.REGISTER,
    mutationFn: async (payload: RegisterPayload) => {
      const res = await axiosInstance.post<AuthResponse>(
        ENDPOINTS.AUTH.REGISTER,
        payload
      );
      return res.data.data;
    },
    onSuccess: (user) => {
      // Instantly populate the "me" cache with the newly created user
      queryClient.setQueryData(AUTH_KEYS.ME, user);
    },
  });
};

// ─── useLogout ────────────────────────────────────────────────────────────────
/**
 * Mutation hook for logging out.
 * On success, clears the entire query cache (removes all user data).
 *
 * Usage:
 *   const { mutate: logout } = useLogout();
 *   logout();
 */
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, void>({
    mutationKey: AUTH_KEYS.LOGOUT,
    mutationFn: async () => {
      await axiosInstance.post(ENDPOINTS.AUTH.LOGOUT);
    },
    onSuccess: () => {
      // Close the WebSocket — server removes user from onlineUsers Map
      // and broadcasts updated online list to all connected clients
      disconnectSocket();

      // Wipe all cached query data — user is fully signed out
      queryClient.clear();
    },
  });
};