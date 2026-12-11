
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useQuery } from "@tanstack/react-query";
import { getAcademicSessionsForResults, getTerms, type AcademicSessionOption, type TermOption } from "../academics/api/academic-placement.api";
import { useAuth } from "../auth/useAuth";



interface AcademicSelection {
  academicSessionId: string;
  termId: string;
}

interface AcademicContextValue {
  sessions: AcademicSessionOption[];
  terms: TermOption[];

  academicSessionId: string;
  termId: string;

  selectedSession: AcademicSessionOption | null;
  selectedTerm: TermOption | null;

  setAcademicSessionId: (id: string) => void;
  setTermId: (id: string) => void;

  isLoadingSessions: boolean;
  isLoadingTerms: boolean;

  sessionsError: string | null;
  termsError: string | null;

  isHistorical: boolean;
  hasCompleteContext: boolean;
}

const AcademicContext =
  createContext<AcademicContextValue | null>(null);

const EMPTY_SELECTION: AcademicSelection = {
  academicSessionId: "",
  termId: "",
};

function getErrorMessage(error: unknown): string | null {
  if (error instanceof Error) {
    return error.message;
  }

  return error ? "Unable to load academic data." : null;
}

function readStoredSelection(
  storageKey: string | null,
): AcademicSelection {
  if (!storageKey) {
    return EMPTY_SELECTION;
  }

  try {
    const stored = localStorage.getItem(storageKey);

    if (!stored) {
      return EMPTY_SELECTION;
    }

    const parsed: unknown = JSON.parse(stored);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("academicSessionId" in parsed) ||
      !("termId" in parsed)
    ) {
      return EMPTY_SELECTION;
    }

    const selection = parsed as AcademicSelection;

    return {
      academicSessionId:
        typeof selection.academicSessionId === "string"
          ? selection.academicSessionId
          : "",
      termId:
        typeof selection.termId === "string"
          ? selection.termId
          : "",
    };
  } catch {
    return EMPTY_SELECTION;
  }
}

export function AcademicContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { school, portal } = useAuth();

  const storageKey = school?.id
    ? `schoolos:academic-context:${school.id}`
    : null;

  const [selection, setSelection] =
    useState<AcademicSelection>(() =>
      readStoredSelection(storageKey),
    );

  /*
   * -------------------------------------------------------
   * ACADEMIC SESSIONS
   * -------------------------------------------------------
   */

  const sessionsQuery = useQuery({
    queryKey: [
      "academic-context",
      "sessions",
      school?.id,
    ],

    queryFn: getAcademicSessionsForResults,

    enabled:
      portal === "SCHOOL" &&
      Boolean(school?.id),

    staleTime: 5 * 60 * 1000,
  });

  const sessions = sessionsQuery.data ?? [];

  /*
   * -------------------------------------------------------
   * ACADEMIC TERMS
   * -------------------------------------------------------
   */

  const academicSessionId = selection.academicSessionId;

  const termsQuery = useQuery({
    queryKey: [
      "academic-context",
      "terms",
      school?.id,
      academicSessionId,
    ],

    queryFn: () => getTerms(academicSessionId),

    enabled:
      portal === "SCHOOL" &&
      Boolean(school?.id) &&
      Boolean(academicSessionId),

    staleTime: 5 * 60 * 1000,
  });

  const terms = termsQuery.data ?? [];

  /*
   * -------------------------------------------------------
   * AUTOMATIC SESSION SELECTION
   * -------------------------------------------------------
   *
   * Restore a valid saved session.
   * Otherwise select the unique current active session.
   * Do not guess when multiple current sessions exist.
   */

  useEffect(() => {
    if (!sessionsQuery.isSuccess) {
      return;
    }

    setSelection((current) => {
      const savedSessionExists = sessions.some(
        (session) =>
          session.id === current.academicSessionId,
      );

      if (savedSessionExists) {
        return current;
      }

      const currentSessions = sessions.filter(
        (session) =>
          session.isCurrent === true &&
          session.isActive !== false,
      );

      if (currentSessions.length !== 1) {
        return EMPTY_SELECTION;
      }

      return {
        academicSessionId: currentSessions[0].id,
        termId: "",
      };
    });
  }, [sessions, sessionsQuery.isSuccess]);

  /*
   * -------------------------------------------------------
   * AUTOMATIC TERM SELECTION
   * -------------------------------------------------------
   *
   * Restore a valid saved term.
   * Otherwise select the unique current active term.
   */

  useEffect(() => {
    if (
      !academicSessionId ||
      !termsQuery.isSuccess
    ) {
      return;
    }

    setSelection((current) => {
      if (
        current.academicSessionId !==
        academicSessionId
      ) {
        return current;
      }

      const savedTermExists = terms.some(
        (term) => term.id === current.termId,
      );

      if (savedTermExists) {
        return current;
      }

      const currentTerms = terms.filter(
        (term) =>
          term.isCurrent === true &&
          term.isActive !== false,
      );

      if (currentTerms.length !== 1) {
        return {
          ...current,
          termId: "",
        };
      }

      return {
        ...current,
        termId: currentTerms[0].id,
      };
    });
  }, [
    academicSessionId,
    terms,
    termsQuery.isSuccess,
  ]);

  /*
   * -------------------------------------------------------
   * PERSIST SELECTION
   * -------------------------------------------------------
   */

  useEffect(() => {
    if (!storageKey) {
      return;
    }

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(selection),
      );
    } catch {
      // Academic context remains usable if storage is unavailable.
    }
  }, [storageKey, selection]);

  /*
   * -------------------------------------------------------
   * SELECTION ACTIONS
   * -------------------------------------------------------
   */

  const setAcademicSessionId = useCallback(
    (id: string) => {
      setSelection((current) => {
        if (current.academicSessionId === id) {
          return current;
        }

        return {
          academicSessionId: id,
          termId: "",
        };
      });
    },
    [],
  );

  const setTermId = useCallback((id: string) => {
    setSelection((current) => ({
      ...current,
      termId: id,
    }));
  }, []);

  /*
   * -------------------------------------------------------
   * SELECTED RECORDS
   * -------------------------------------------------------
   */

  const selectedSession =
    sessions.find(
      (session) =>
        session.id === academicSessionId,
    ) ?? null;

  const selectedTerm =
    terms.find(
      (term) => term.id === selection.termId,
    ) ?? null;

  const isHistorical =
    selectedSession?.isActive === false ||
    selectedTerm?.isActive === false;

  /*
   * -------------------------------------------------------
   * CONTEXT VALUE
   * -------------------------------------------------------
   */

  const value = useMemo<AcademicContextValue>(
    () => ({
      sessions,
      terms,

      academicSessionId,
      termId: selection.termId,

      selectedSession,
      selectedTerm,

      setAcademicSessionId,
      setTermId,

      isLoadingSessions: sessionsQuery.isLoading,
      isLoadingTerms: termsQuery.isLoading,

      sessionsError: getErrorMessage(
        sessionsQuery.error,
      ),

      termsError: getErrorMessage(
        termsQuery.error,
      ),

      isHistorical,

      hasCompleteContext:
        Boolean(academicSessionId) &&
        Boolean(selection.termId),
    }),
    [
      sessions,
      terms,
      academicSessionId,
      selection.termId,
      selectedSession,
      selectedTerm,
      setAcademicSessionId,
      setTermId,
      sessionsQuery.isLoading,
      sessionsQuery.error,
      termsQuery.isLoading,
      termsQuery.error,
      isHistorical,
    ],
  );

  return (
    <AcademicContext.Provider value={value}>
      {children}
    </AcademicContext.Provider>
  );
}

export function useAcademicContext() {
  const context = useContext(AcademicContext);

  if (!context) {
    throw new Error(
      "useAcademicContext must be used inside AcademicContextProvider.",
    );
  }

  return context;
}
