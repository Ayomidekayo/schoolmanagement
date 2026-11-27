# Timetable builder correction

Replace the matching files in `apps/api/src/modules/timetable-builder/` with the files in this folder.

The service imports the existing academic context service from:
`../academic-context/academic-context.service.js`

## Updated API behaviour

- `GET /api/v1/timetable/builder/options` returns classes, teachers, configuration, and automatically resolved `academicContext`; it no longer returns a list of sessions/terms for a picker.
- `GET /api/v1/timetable/schedules/current?scope=CLASS&classId=<uuid>` returns the current draft/published schedule(s), academic context, and any conflicting scope schedules.
- `POST /api/v1/timetable/schedules` accepts only the target (`scope`, `classId`, `sectionId`, optional `name`). It creates the initial draft or returns an existing draft. If a published timetable already exists, it returns HTTP 409 with `code: PUBLISHED_TIMETABLE_EXISTS`.
- `POST /api/v1/timetable/schedules/:scheduleId/revisions` creates a new draft by copying the current published timetable.
- `POST /api/v1/timetable/schedules/:scheduleId/archive` archives a published timetable.
- Publishing a revision archives the previous published version, then publishes the draft.

## Frontend changes required

Do not send `academicSessionId` or `termId` in `POST /schedules`.
Read the current period from `builder/options.academicContext`.
Use `GET /schedules/current` to show an existing draft/published timetable before deciding whether to create or revise it.
Handle `409` responses by rendering the supplied `data.existingSchedules` and action metadata.

## Notes

- The code preserves the current `TimetableSchedule` Prisma model and existing entry validation.
- The academic context resolver currently fails closed when multiple current sessions are ambiguous. Because `AcademicClass` has no `campusId` in the supplied schema, automatic per-class campus resolution is not implemented here.
- The advisory lock serializes schedule creation, revision, archive, and publication operations for the same school/session/term/class target.
- Run the API TypeScript build and Prisma type-check after replacing the files. This patch has not been executed against your database.
