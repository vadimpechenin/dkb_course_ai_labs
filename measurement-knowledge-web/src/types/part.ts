import type { Numeric } from "./common";

export interface PartType {
  id: string;
  code: string;
  name: string;
  description: string | null;
  parent_id: string | null;
  is_active: boolean;
}

export interface Part {
  id: string;
  part_type_id: string;
  code: string;
  name: string;
  description: string | null;
  material: string | null;
  length_mm: Numeric | null;
  width_mm: Numeric | null;
  height_mm: Numeric | null;
  mass_kg: Numeric | null;
  geometry_description: string | null;
  image_path: string | null;
  is_active: boolean;
}

export interface PartParameter {
  id: string;
  part_id: string;
  parameter_type_id: string;
  parameter_name: string;
  nominal_value: Numeric | null;
  tolerance_plus: Numeric | null;
  tolerance_minus: Numeric | null;
  tolerance_value: Numeric | null;
  unit_id: string;
  surface_type: string | null;
  measurement_zone: string | null;
  description: string | null;
}
