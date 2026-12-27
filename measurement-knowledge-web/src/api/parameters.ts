import { api } from "./client";
import type { ParameterType } from "../types/parameter";

export const getParameterTypes = async (): Promise<ParameterType[]> => {
  const response = await api.get<ParameterType[]>("/parameters/types");
  return response.data;
};

export const getParameterType = async (
  parameterTypeId: string
): Promise<ParameterType> => {
  const response = await api.get<ParameterType>(
    `/parameters/types/${parameterTypeId}`
  );
  return response.data;
};
