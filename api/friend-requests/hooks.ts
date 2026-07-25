import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../axiosinstance";
import { ENDPOINTS } from "../endpoints";
import type { AuthUser, ApiResponse } from "../auth/schema";
import { AUTH_KEYS } from "../auth/key";

export interface FriendRequest {
  _id: string;
  sender: AuthUser;
  receiver: AuthUser;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

// ─── Send Friend Request (used from Suggestions page) ─────────────────────────
export const useSendFriendRequest = () => {
  const queryClient = useQueryClient();
  return useMutation<any, Error, string>({
    mutationKey: ["friend-requests", "send"],
    mutationFn: async (receiverId: string) => {
      const res = await axiosInstance.post(ENDPOINTS.FRIEND_REQUESTS.SEND(receiverId));
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AUTH_KEYS.ME });
      queryClient.invalidateQueries({ queryKey: ["users", "suggestions"] });
    },
  });
};

// ─── Get Friends List ──────────────────────────────────────────────────────────
export const useGetFriends = () => {
  return useQuery<AuthUser[]>({
    queryKey: ["friends"],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<AuthUser[]>>(ENDPOINTS.FRIENDS.LIST);
      return res.data.data;
    },
  });
};

// ─── Unfriend ─────────────────────────────────────────────────────────────────
export const useUnfriend = () => {
  const queryClient = useQueryClient();
  return useMutation<any, Error, string>({
    mutationFn: async (friendId: string) => {
      const res = await axiosInstance.delete(ENDPOINTS.FRIENDS.UNFRIEND(friendId));
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friends"] });
      queryClient.invalidateQueries({ queryKey: AUTH_KEYS.ME });
    },
  });
};

// ─── Get Received Requests ─────────────────────────────────────────────────────
export const useGetReceivedRequests = () => {
  return useQuery<FriendRequest[]>({
    queryKey: ["friend-requests", "received"],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<FriendRequest[]>>(
        ENDPOINTS.FRIEND_REQUESTS.RECEIVED
      );
      return res.data.data;
    },
  });
};

// ─── Get Sent Requests ─────────────────────────────────────────────────────────
export const useGetSentRequests = () => {
  return useQuery<FriendRequest[]>({
    queryKey: ["friend-requests", "sent"],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<FriendRequest[]>>(
        ENDPOINTS.FRIEND_REQUESTS.SENT
      );
      return res.data.data;
    },
  });
};

// ─── Accept Request ────────────────────────────────────────────────────────────
export const useAcceptRequest = () => {
  const queryClient = useQueryClient();
  return useMutation<any, Error, string>({
    mutationFn: async (requestId: string) => {
      const res = await axiosInstance.post(ENDPOINTS.FRIEND_REQUESTS.ACCEPT(requestId));
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friend-requests", "received"] });
      queryClient.invalidateQueries({ queryKey: ["friends"] });
      queryClient.invalidateQueries({ queryKey: AUTH_KEYS.ME });
    },
  });
};

// ─── Reject Request ────────────────────────────────────────────────────────────
export const useRejectRequest = () => {
  const queryClient = useQueryClient();
  return useMutation<any, Error, string>({
    mutationFn: async (requestId: string) => {
      const res = await axiosInstance.post(ENDPOINTS.FRIEND_REQUESTS.REJECT(requestId));
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friend-requests", "received"] });
    },
  });
};

// ─── Cancel Sent Request ───────────────────────────────────────────────────────
export const useCancelRequest = () => {
  const queryClient = useQueryClient();
  return useMutation<any, Error, string>({
    mutationFn: async (requestId: string) => {
      const res = await axiosInstance.delete(ENDPOINTS.FRIEND_REQUESTS.CANCEL(requestId));
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friend-requests", "sent"] });
    },
  });
};
