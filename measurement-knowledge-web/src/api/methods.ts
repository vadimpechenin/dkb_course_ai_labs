import { api } from "./client";
import type { MeasurementMethod } from "../types/method";

export const getMethods = async (): Promise<MeasurementMethod[]> => {
  const response = await api.get<MeasurementMethod[]>("/methods");
  return response.data;
};
