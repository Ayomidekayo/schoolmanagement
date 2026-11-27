-- SchoolOS academic period integrity constraints
-- Apply this as a separate migration. Do not append it to the RBAC migration.
-- The preflight block stops the migration if existing records violate the
-- invariants, so resolve the reported records before retrying.

BEGIN;

DO $schoolos_academic_period_preflight$
BEGIN
    -- There must not be more than one current term in an academic session.
    IF EXISTS (
        SELECT 1
        FROM "Term"
        WHERE "isCurrent" = TRUE
        GROUP BY "academicSessionId"
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Academic period migration stopped: one or more academic sessions have multiple current terms. Resolve them before retrying.';
    END IF;

    -- A current term must be active and not soft-deleted.
    IF EXISTS (
        SELECT 1
        FROM "Term"
        WHERE "isCurrent" = TRUE
          AND ("isActive" = FALSE OR "isDeleted" = TRUE)
    ) THEN
        RAISE EXCEPTION
            'Academic period migration stopped: one or more current terms are inactive or deleted. Correct them before retrying.';
    END IF;

    -- Enforce case-insensitive, whitespace-normalized term names per session.
    IF EXISTS (
        SELECT 1
        FROM "Term"
        GROUP BY "academicSessionId", LOWER(BTRIM("name"))
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Academic period migration stopped: duplicate term names differing only by letter case or surrounding whitespace exist in one or more sessions.';
    END IF;

    -- At most one current school-wide session per school.
    IF EXISTS (
        SELECT 1
        FROM "AcademicSession"
        WHERE "campusId" IS NULL
          AND "isCurrent" = TRUE
          AND "isActive" = TRUE
          AND "isDeleted" = FALSE
        GROUP BY "schoolId"
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Academic period migration stopped: one or more schools have multiple current school-wide academic sessions.';
    END IF;

    -- At most one current session per campus.
    IF EXISTS (
        SELECT 1
        FROM "AcademicSession"
        WHERE "campusId" IS NOT NULL
          AND "isCurrent" = TRUE
          AND "isActive" = TRUE
          AND "isDeleted" = FALSE
        GROUP BY "schoolId", "campusId"
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Academic period migration stopped: one or more campuses have multiple current academic sessions.';
    END IF;

    -- Session names are unique per school, ignoring case and surrounding whitespace.
    IF EXISTS (
        SELECT 1
        FROM "AcademicSession"
        GROUP BY "schoolId", LOWER(BTRIM("name"))
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Academic period migration stopped: duplicate academic session names differing only by letter case or surrounding whitespace exist in one or more schools.';
    END IF;

    -- A current academic session must be active and not soft-deleted.
    IF EXISTS (
        SELECT 1
        FROM "AcademicSession"
        WHERE "isCurrent" = TRUE
          AND ("isActive" = FALSE OR "isDeleted" = TRUE)
    ) THEN
        RAISE EXCEPTION
            'Academic period migration stopped: one or more current academic sessions are inactive or deleted. Correct them before retrying.';
    END IF;
END;
$schoolos_academic_period_preflight$;

-- A session can have only one current term.
CREATE UNIQUE INDEX "Term_one_current_per_session"
ON "Term" ("academicSessionId")
WHERE "isCurrent" = TRUE;

-- Terms are named uniquely within a session, ignoring case and surrounding
-- whitespace. This also reserves names held by soft-deleted terms.
CREATE UNIQUE INDEX "Term_session_normalized_name_key"
ON "Term" ("academicSessionId", LOWER(BTRIM("name")));

-- isCurrent can only be true for an active, non-deleted term.
ALTER TABLE "Term"
ADD CONSTRAINT "Term_current_must_be_active"
CHECK (
    "isCurrent" = FALSE
    OR ("isActive" = TRUE AND "isDeleted" = FALSE)
);

-- Session names are unique per school, ignoring case and surrounding whitespace.
-- This also reserves names held by soft-deleted sessions.
CREATE UNIQUE INDEX "AcademicSession_school_normalized_name_key"
ON "AcademicSession" ("schoolId", LOWER(BTRIM("name")));

-- A school may have one current school-wide session (campusId IS NULL).
CREATE UNIQUE INDEX "AcademicSession_one_current_school_wide"
ON "AcademicSession" ("schoolId")
WHERE "campusId" IS NULL
  AND "isCurrent" = TRUE
  AND "isActive" = TRUE
  AND "isDeleted" = FALSE;

-- Each campus may have one current campus-specific session.
CREATE UNIQUE INDEX "AcademicSession_one_current_per_campus"
ON "AcademicSession" ("schoolId", "campusId")
WHERE "campusId" IS NOT NULL
  AND "isCurrent" = TRUE
  AND "isActive" = TRUE
  AND "isDeleted" = FALSE;

-- isCurrent can only be true for an active, non-deleted session.
ALTER TABLE "AcademicSession"
ADD CONSTRAINT "AcademicSession_current_must_be_active"
CHECK (
    "isCurrent" = FALSE
    OR ("isActive" = TRUE AND "isDeleted" = FALSE)
);

COMMIT;