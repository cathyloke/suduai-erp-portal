import { apiClient } from "./apiClient";
import type { ApiSuccessResponse } from "@/types/order";
import type {
  AuthMeResponse,
  AuthTokenResponse,
  LoginPayload,
} from "@/types/auth";

export const authService = {
  async login(
    payload: LoginPayload,
  ): Promise<ApiSuccessResponse<AuthTokenResponse>> {
    const { data } = await apiClient.post<
      ApiSuccessResponse<AuthTokenResponse>
    >("/auth/login", payload);
    return data;
  },

  async getMe(): Promise<ApiSuccessResponse<AuthMeResponse>> {
    const { data } =
      await apiClient.get<ApiSuccessResponse<AuthMeResponse>>("/auth/me");
    return data;
  },
};
