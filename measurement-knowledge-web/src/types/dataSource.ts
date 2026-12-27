export interface DataSource {
  id: string;
  title: string;
  source_type: string | null;
  author: string | null;
  year: number | null;
  page_reference: string | null;
  url: string | null;
  notes: string | null;
}
