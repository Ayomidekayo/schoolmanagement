export interface RegisterSchoolResult {
requiresEmailVerification: boolean;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  school: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface LoginResult {
  accessToken: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  school: {
    id: string;
    name: string;
    slug: string;
  };
  roles: string[];
  permissions: string[];
}

export interface VerifyEmailResult {
  verified: true;
  email: string;
}
