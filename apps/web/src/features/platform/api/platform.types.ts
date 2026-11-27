export interface PlatformUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface PlatformLoginResponse {
  token: string;
  user: PlatformUser;
  roles: string[];
}

export interface PlatformSchool {
  id: string;
  name: string;
  slug: string;
  status: string;
  email: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  createdAt: string;
  _count: {
    memberships: number;
    students: number;
    academicSessions: number;
  };
}

export interface PlatformSchoolsResponse {
  items: PlatformSchool[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PlatformDashboardSummary {
  schools: {
    total: number;
    active: number;
  };
  users: number;
  students: number;
}
