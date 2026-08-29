import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../axiosinstance";
import { ENDPOINTS } from "../endpoints";
import type { ApiResponse } from "../auth/schema";
import type { Conversation } from "@/store/chatStore";

export interface CreateGroupPayload {
  name: string;
  memberIds: string[];
}

// ─── 1. Fetch all groups the current user is in ───────────────────────────────
export const useGetGroups = () => {
  return useQuery<Conversation[]>({
    queryKey: ["groups"],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<Conversation[]>>(
        ENDPOINTS.GROUPS.LIST
      );
      return res.data.data;
    },
  });
};

// ─── 2. Create a new group ────────────────────────────────────────────────────
export const useCreateGroup = () => {
  const queryClient = useQueryClient();
  return useMutation<Conversation, Error, CreateGroupPayload>({
    mutationFn: async (payload) => {
      const res = await axiosInstance.post<ApiResponse<Conversation>>(
        ENDPOINTS.GROUPS.CREATE,
        payload
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};

// ─── 3. Get a single group by ID ──────────────────────────────────────────────
export const useGetGroupById = (id: string | null) => {
  return useQuery<Conversation>({
    queryKey: ["groups", id],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<Conversation>>(
        ENDPOINTS.GROUPS.BY_ID(id!)
      );
      return res.data.data;
    },
    enabled: !!id,
  });
};

// ─── 4. Add members to a group (admin only) ───────────────────────────────────
export const useAddMembers = () => {
  const queryClient = useQueryClient();
  return useMutation<Conversation, Error, { groupId: string; memberIds: string[] }>({
    mutationFn: async ({ groupId, memberIds }) => {
      const res = await axiosInstance.post<ApiResponse<Conversation>>(
        ENDPOINTS.GROUPS.ADD_MEMBERS(groupId),
        { memberIds }
      );
      return res.data.data;
    },
    onSuccess: (_, { groupId }) => {
      queryClient.invalidateQueries({ queryKey: ["groups", groupId] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};

// ─── 5. Remove a member from a group (admin only) ─────────────────────────────
export const useRemoveMember = () => {
  const queryClient = useQueryClient();
  return useMutation<Conversation, Error, { groupId: string; userId: string }>({
    mutationFn: async ({ groupId, userId }) => {
      const res = await axiosInstance.delete<ApiResponse<Conversation>>(
        ENDPOINTS.GROUPS.REMOVE_MEMBER(groupId, userId)
      );
      return res.data.data;
    },
    onSuccess: (_, { groupId }) => {
      queryClient.invalidateQueries({ queryKey: ["groups", groupId] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};

// ─── 6. Update group name/avatar (admin only) ─────────────────────────────────
export const useUpdateGroup = () => {
  const queryClient = useQueryClient();
  return useMutation<
    Conversation,
    Error,
    { groupId: string; name?: string; avatar?: string }
  >({
    mutationFn: async ({ groupId, ...body }) => {
      const res = await axiosInstance.put<ApiResponse<Conversation>>(
        ENDPOINTS.GROUPS.UPDATE(groupId),
        body
      );
      return res.data.data;
    },
    onSuccess: (_, { groupId }) => {
      queryClient.invalidateQueries({ queryKey: ["groups", groupId] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};

// ─── 7. Delete a group (admin only) ──────────────────────────────────────────
export const useDeleteGroup = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (groupId) => {
      await axiosInstance.delete(ENDPOINTS.GROUPS.DELETE(groupId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};

// ─── 8. Leave a group ────────────────────────────────────────────────────────
export const useLeaveGroup = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (groupId) => {
      await axiosInstance.delete(ENDPOINTS.GROUPS.LEAVE(groupId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
};
