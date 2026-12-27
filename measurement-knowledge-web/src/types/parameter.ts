export interface Unit {
  id: string;
  code: string;
  name: string;
  symbol: string;
}

export interface ParameterType {
  id: string;
  code: string;
  name: string;
  description: string | null;
  unit_id: string;
  parameter_group: string;
  is_active: boolean;
}
