import { api } from "./client";
import type { User, UserCreate, UserUpdate } from "../types/auth";

export interface UsersQuery {
  role?: string;
  is_active?: boolean;
  skip?: number;
  limit?: number;
}

export const getUsers = async (params: UsersQuery = {}): Promise<User[]> => {
  const response = await api.get<User[]>("/users", { params });
  return response.data;
};

export const getStudents = async (
  params: Omit<UsersQuery, "role"> = {}
): Promise<User[]> => {
  const response = await api.get<User[]>("/users/students", { params });
  return response.data;
};

export const createUser = async (payload: UserCreate): Promise<User> => {
  const response = await api.post<User>("/users", payload);
  return response.data;
};

export const updateUser = async (
  userId: string,
  payload: UserUpdate
): Promise<User> => {
  const response = await api.put<User>(`/users/${userId}`, payload);
  return response.data;
};
