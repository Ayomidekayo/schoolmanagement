import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { getMySchool } from "./school.api";
import type { School } from "./school.types";

interface SchoolContextValue {
  school: School | null;
  loading: boolean;
  error: string | null;
  refreshSchool: () => Promise<void>;
}

const SchoolContext =
  createContext<SchoolContextValue | undefined>(
    undefined,
  );

interface SchoolProviderProps {
  children: ReactNode;
}

export function SchoolProvider({
  children,
}: SchoolProviderProps) {
  const [school, setSchool] =
    useState<School | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const loadSchool = async () => {
    try {
      setLoading(true);
      setError(null);

      const response =
        await getMySchool();

      setSchool(response.data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load school information.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo(
    () => ({
      school,
      loading,
      error,
      refreshSchool: loadSchool,
    }),
    [school, loading, error],
  );

  return (
    <SchoolContext.Provider value={value}>
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchool() {
  const context =
    useContext(SchoolContext);

  if (!context) {
    throw new Error(
      "useSchool must be used inside SchoolProvider",
    );
  }

  return context;
}