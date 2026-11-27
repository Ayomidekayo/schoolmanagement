import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type {
  AuthSchool,
  AuthUser,
  LoginInput,
} from "./auth.types";


import {
  getCurrentUser,
  login as loginRequest,
} from "./auth.api";

import { getPortalFromRoles } from "./auth.utils";

import type { Portal } from "../../components/navigation/navigation.types";

/*
 * -------------------------------------------------------
 * AUTH SESSION DATA
 * -------------------------------------------------------
 */

interface AuthSession {
  accessToken: string;
  user: AuthUser;
  school: AuthSchool;
  roles: string[];
  permissions: string[];
}

/*
 * -------------------------------------------------------
 * AUTH CONTEXT
 * -------------------------------------------------------
 */

interface AuthContextValue {
  user: AuthUser | null;
  school: AuthSchool | null;

  roles: string[];
  permissions: string[];

  portal: Portal;

  accessToken: string | null;

  isAuthenticated: boolean;
  isLoading: boolean;

  login: (input: LoginInput) => Promise<void>;

  acceptInvitation: (data: AuthSession) => void;

  logout: () => void;

  updateUser: (user: AuthUser) => void;

  refreshSession: () => Promise<void>;
}

export const AuthContext =
  createContext<AuthContextValue | null>(null);

/*
 * -------------------------------------------------------
 * LOCAL STORAGE HELPERS
 * -------------------------------------------------------
 */

function getStoredValue<T>(
  key: string,
): T | null {
  try {
    const value = localStorage.getItem(key);

    if (!value) {
      return null;
    }

    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

/*
 * -------------------------------------------------------
 * AUTH PROVIDER
 * -------------------------------------------------------
 */

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  /*
   * -------------------------------------------------------
   * AUTH STATE
   * -------------------------------------------------------
   */

  const sessionVersionRef = useRef(0);
  const [accessToken, setAccessToken] =
    useState<string | null>(() =>
      localStorage.getItem("accessToken"),
    );

  const [user, setUser] =
    useState<AuthUser | null>(() =>
      getStoredValue<AuthUser>("authUser"),
    );

  const [school, setSchool] =
    useState<AuthSchool | null>(() =>
      getStoredValue<AuthSchool>("authSchool"),
    );

  const [roles, setRoles] =
    useState<string[]>(() =>
      getStoredValue<string[]>("authRoles") ?? [],
    );

  const [permissions, setPermissions] =
    useState<string[]>(() =>
      getStoredValue<string[]>(
        "authPermissions",
      ) ?? [],
    );

  const [isLoading, setIsLoading] =
    useState(true);

  /*
   * -------------------------------------------------------
   * LOGOUT
   * -------------------------------------------------------
   */

const logout = useCallback(() => {
  sessionVersionRef.current += 1;

  localStorage.removeItem("accessToken");
  localStorage.removeItem("authUser");
  localStorage.removeItem("authSchool");
  localStorage.removeItem("authRoles");
  localStorage.removeItem("authPermissions");

  setAccessToken(null);
  setUser(null);
  setSchool(null);
  setRoles([]);
  setPermissions([]);
  setIsLoading(false);
}, []);

  /*
   * -------------------------------------------------------
   * ESTABLISH AUTHENTICATED SESSION
   * -------------------------------------------------------
   */

const establishSession = useCallback(
  ({
    accessToken: token,
    user: authenticatedUser,
    school: authenticatedSchool,
    roles: authenticatedRoles,
    permissions: authenticatedPermissions,
  }: AuthSession) => {
    // Invalidate any outstanding request from the previous session.
    sessionVersionRef.current += 1;

    // Replace the previous authenticated session.
    localStorage.setItem("accessToken", token);

    localStorage.setItem(
      "authUser",
      JSON.stringify(authenticatedUser)
    );

    localStorage.setItem(
      "authSchool",
      JSON.stringify(authenticatedSchool)
    );

    localStorage.setItem(
      "authRoles",
      JSON.stringify(authenticatedRoles)
    );

    localStorage.setItem(
      "authPermissions",
      JSON.stringify(authenticatedPermissions)
    );

    setAccessToken(token);
    setUser(authenticatedUser);
    setSchool(authenticatedSchool);
    setRoles(authenticatedRoles);
    setPermissions(authenticatedPermissions);
    setIsLoading(false);
  },
  []
);

  /*
   * -------------------------------------------------------
   * RESTORE SESSION
   * -------------------------------------------------------
   */

const refreshSession = useCallback(async () => {
  const requestVersion = sessionVersionRef.current;
  const requestToken = accessToken;

  if (!requestToken) {
    setUser(null);
    setSchool(null);
    setRoles([]);
    setPermissions([]);
    setIsLoading(false);
    return;
  }

  setIsLoading(true);

  try {
    const response = await getCurrentUser();

    // Ignore responses belonging to an older session.
    if (
      requestVersion !== sessionVersionRef.current ||
      requestToken !== localStorage.getItem("accessToken")
    ) {
      return;
    }

    const {
      user: authenticatedUser,
      school: authenticatedSchool,
      roles: authenticatedRoles,
      permissions: authenticatedPermissions,
    } = response.data;

    setUser(authenticatedUser);
    setSchool(authenticatedSchool);
    setRoles(authenticatedRoles);
    setPermissions(authenticatedPermissions);

    localStorage.setItem(
      "authUser",
      JSON.stringify(authenticatedUser)
    );

    localStorage.setItem(
      "authSchool",
      JSON.stringify(authenticatedSchool)
    );

    localStorage.setItem(
      "authRoles",
      JSON.stringify(authenticatedRoles)
    );

    localStorage.setItem(
      "authPermissions",
      JSON.stringify(authenticatedPermissions)
    );
  } catch (error) {
    // Do not log out a newly established session because
    // an older session-restoration request failed.
    if (
      requestVersion === sessionVersionRef.current &&
      requestToken === localStorage.getItem("accessToken")
    ) {
      console.error("Failed to restore session:", error);
      logout();
    }
  } finally {
    if (requestVersion === sessionVersionRef.current) {
      setIsLoading(false);
    }
  }
}, [accessToken, logout]);

  /*
   * -------------------------------------------------------
   * INITIAL SESSION RESTORATION
   * -------------------------------------------------------
   */

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  /*
   * -------------------------------------------------------
   * LOGIN
   * -------------------------------------------------------
   */

const login = useCallback(
  async (input: LoginInput) => {
    setIsLoading(true);

    try {
      const response = await loginRequest(input);

      const {
        accessToken,
        user,
        school,
        roles,
        permissions,
      } = response.data;

      establishSession({
        accessToken,
        user,
        school,
        roles,
        permissions,
      });

      const meResponse = await getCurrentUser();

      setUser(meResponse.data.user);
      setSchool(meResponse.data.school);
      setRoles(meResponse.data.roles);
      setPermissions(meResponse.data.permissions);

      localStorage.setItem(
        "authUser",
        JSON.stringify(meResponse.data.user),
      );

      localStorage.setItem(
        "authSchool",
        JSON.stringify(meResponse.data.school),
      );

      localStorage.setItem(
        "authRoles",
        JSON.stringify(meResponse.data.roles),
      );

      localStorage.setItem(
        "authPermissions",
        JSON.stringify(meResponse.data.permissions),
      );
    } finally {
      setIsLoading(false);
    }
  },
  [establishSession],
);

  /*
   * -------------------------------------------------------
   * ACCEPT INVITATION
   * -------------------------------------------------------
   */

  const acceptInvitation = useCallback(
    (data: AuthSession) => {
      establishSession(data);
    },
    [establishSession],
  );

  /*
   * -------------------------------------------------------
   * UPDATE USER
   * -------------------------------------------------------
   */

  const updateUser = useCallback(
    (updatedUser: AuthUser) => {
      localStorage.setItem(
        "authUser",
        JSON.stringify(updatedUser),
      );

      setUser(updatedUser);
    },
    [],
  );

  /*
   * -------------------------------------------------------
   * HANDLE EXPIRED / INVALID TOKEN
   * -------------------------------------------------------
   */

  useEffect(() => {
    function handleAuthExpired() {
      logout();
    }

    window.addEventListener(
      "schoolos:auth-expired",
      handleAuthExpired,
    );

    return () => {
      window.removeEventListener(
        "schoolos:auth-expired",
        handleAuthExpired,
      );
    };
  }, [logout]);

  /*
   * -------------------------------------------------------
   * DERIVED VALUES
   * -------------------------------------------------------
   */

  const portal = useMemo(
    () => getPortalFromRoles(roles),
    [roles],
  );

  const isAuthenticated =
    Boolean(accessToken) &&
    Boolean(user);

  /*
   * -------------------------------------------------------
   * CONTEXT VALUE
   * -------------------------------------------------------
   */

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      school,

      roles,
      permissions,

      portal,

      accessToken,

      isAuthenticated,
      isLoading,

      login,
      acceptInvitation,
      logout,
      updateUser,
      refreshSession,
    }),
    [
      user,
      school,
      roles,
      permissions,
      portal,
      accessToken,
      isAuthenticated,
      isLoading,
      login,
      acceptInvitation,
      logout,
      updateUser,
      refreshSession,
    ],
  );

  /*
   * -------------------------------------------------------
   * PROVIDER
   * -------------------------------------------------------
   */

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}