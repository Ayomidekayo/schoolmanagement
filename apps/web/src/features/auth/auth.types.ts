export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  profilePhotoUrl?: string | null;
  profilePhotoKey?: string | null;
}

export interface AuthSchool {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
}

export interface AuthData {
  accessToken: string;
  user: AuthUser;
  school: AuthSchool;
  roles: string[];
  permissions: string[];
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: AuthData;
}

export interface MeData {
  user: AuthUser;

  school: AuthSchool;

  membership: {
    id: string;
    status: string;
    joinedAt: string;
  };

  roles: string[];

  permissions: string[];
}

export interface MeResponse {
  success: boolean;
  message: string;
  data: MeData;
}

export interface RegisterSchoolResponse {
  success: boolean;
  message: string;
  data: {
    school: AuthSchool;
    user: AuthUser;
  };
}

export interface LoginInput {
  email: string;
  password: string;
}