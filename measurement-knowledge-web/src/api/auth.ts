import { api } from "./client";
import type { LoginRequest, TokenResponse, User } from "../types/auth";

export const login = async (payload: LoginRequest): Promise<TokenResponse> => {
  const response = await api.post<TokenResponse>("/auth/login", payload);
  return response.data;
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<User>("/users/me");
  return response.data;
};
