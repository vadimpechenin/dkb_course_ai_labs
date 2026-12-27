import { api } from "./client";
import type { Unit } from "../types/parameter";

export const getUnits = async (): Promise<Unit[]> => {
  const response = await api.get<Unit[]>("/units");
  return response.data;
};
