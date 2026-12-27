import { api } from "./client";
import type { PaginationParams } from "../types/common";
import type {
  DeviceCapability,
  DeviceCategory,
  DeviceDetail,
  MeasuringDevice,
} from "../types/device";

export interface DevicesQuery extends PaginationParams {
  category_id?: string;
  method_id?: string;
}

export const getDevices = async (
  params: DevicesQuery = {}
): Promise<MeasuringDevice[]> => {
  const response = await api.get<MeasuringDevice[]>("/devices", { params });
  return response.data;
};

export const getDevice = async (deviceId: string): Promise<DeviceDetail> => {
  const response = await api.get<DeviceDetail>(`/devices/${deviceId}`);
  return response.data;
};

export const getDeviceCategories = async (): Promise<DeviceCategory[]> => {
  const response = await api.get<DeviceCategory[]>("/devices/categories");
  return response.data;
};

export const getDeviceCapabilities = async (
  deviceId: string
): Promise<DeviceCapability[]> => {
  const response = await api.get<DeviceCapability[]>(
    `/devices/${deviceId}/capabilities`
  );
  return response.data;
};
