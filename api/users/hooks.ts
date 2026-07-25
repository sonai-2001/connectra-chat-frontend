import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../axiosinstance";
import { ENDPOINTS } from "../endpoints";
import type { AuthUser, ApiResponse } from "../auth/schema";

export const useGetSuggestions = () => {
  return useQuery<AuthUser[]>({
    queryKey: ["users", "suggestions"],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<AuthUser[]>>(
        ENDPOINTS.USERS.SUGGESTIONS
      );
      return res.data.data;
    },
    staleTime: 0, // Always get fresh suggestions
    refetchOnWindowFocus: false,
  });
};
