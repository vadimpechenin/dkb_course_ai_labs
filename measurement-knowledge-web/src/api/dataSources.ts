import { api } from "./client";
import type { DataSource } from "../types/dataSource";

export const getDataSources = async (): Promise<DataSource[]> => {
  const response = await api.get<DataSource[]>("/data-sources");
  return response.data;
};

export const getDataSource = async (sourceId: string): Promise<DataSource> => {
  const response = await api.get<DataSource>(`/data-sources/${sourceId}`);
  return response.data;
};
