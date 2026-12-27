export interface MeasurementMethod {
  id: string;
  code: string;
  name: string;
  description: string | null;
  contact_type: string | null;
  is_active: boolean;
}
