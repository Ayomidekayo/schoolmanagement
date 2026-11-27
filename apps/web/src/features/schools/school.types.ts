export interface School {
  id: string;
  name: string;
  slug: string;

  email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;

  logoUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
}

export interface SchoolResponse {
  success: boolean;
  message: string;
  data: School;
}