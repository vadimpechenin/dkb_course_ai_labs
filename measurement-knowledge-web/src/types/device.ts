import type { Numeric } from "./common";

export interface DeviceCategory {
  id: string;
  code: string;
  name: string;
  description: string | null;
  parent_id: string | null;
  is_active: boolean;
}

export interface DeviceCapability {
  id: string;
  device_id: string;
  parameter_type_id: string;
  min_value: Numeric | null;
  max_value: Numeric | null;
  resolution: Numeric | null;
  measurement_error: Numeric | null;
  suitable_for_complex_surface: boolean;
  suitable_for_full_surface: boolean;
  requires_fixture: boolean;
  notes: string | null;
}

export interface MeasuringDevice {
  id: string;
  category_id: string;
  method_id: string;
  code: string;
  name: string;
  manufacturer: string | null;
  model: string | null;
  description: string | null;
  measurement_principle: string | null;
  contact_type: string | null;
  min_size_mm: Numeric | null;
  max_size_mm: Numeric | null;
  resolution_mm: Numeric | null;
  measurement_error_mm: Numeric | null;
  price_category: string | null;
  description_image: string | null;
  is_active: boolean;
}

export interface DeviceDetail extends MeasuringDevice {
  capabilities: DeviceCapability[];
}
