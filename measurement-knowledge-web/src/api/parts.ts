import { api } from "./client";
import type { PaginationParams } from "../types/common";
import type { Part, PartParameter, PartType } from "../types/part";

export interface PartsQuery extends PaginationParams {
  part_type_id?: string;
}

export const getParts = async (params: PartsQuery = {}): Promise<Part[]> => {
  const response = await api.get<Part[]>("/parts", { params });
  return response.data;
};

export const getPart = async (partId: string): Promise<Part> => {
  const response = await api.get<Part>(`/parts/${partId}`);
  return response.data;
};

export const getPartParameters = async (
  partId: string
): Promise<PartParameter[]> => {
  const response = await api.get<PartParameter[]>(
    `/parts/${partId}/parameters`
  );
  return response.data;
};

export const getPartTypes = async (): Promise<PartType[]> => {
  const response = await api.get<PartType[]>("/part-types");
  return response.data;
};
