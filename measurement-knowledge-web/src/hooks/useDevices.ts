import { useCallback, useEffect, useState } from "react";

import { getErrorMessage } from "../api/client";
import {
  getDeviceCategories,
  getDevices,
  type DevicesQuery,
} from "../api/devices";
import type { DeviceCategory, MeasuringDevice } from "../types/device";

export const useDevices = (query: DevicesQuery = {}) => {
  const { category_id, method_id } = query;
  const [devices, setDevices] = useState<MeasuringDevice[]>([]);
  const [categories, setCategories] = useState<DeviceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [devicesData, categoriesData] = await Promise.all([
        getDevices({ limit: 500, category_id, method_id }),
        getDeviceCategories(),
      ]);
      setDevices(devicesData);
      setCategories(categoriesData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [category_id, method_id]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { devices, categories, loading, error, reload };
};
