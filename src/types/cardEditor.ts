export interface CardEditorData {
  name: string;
  designation: string;
  company: string;
  phone: string;
  email: string;

  template: string;
  color: string;
  cardStyle: string;
  font: string;

  backgroundType: string;
  backgroundImage?: string | null;
}