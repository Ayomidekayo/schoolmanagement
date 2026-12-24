# Fee Structures — Express + TypeScript + Prisma

This feature follows the backend conventions supplied in the conversation:

- `*.schema.ts`: Zod request validation
- `*.types.ts`: inferred inputs, response types and feature errors
- `*.repository.ts`: tenant-scoped Prisma queries and transactions
- `*.service.ts`: business rules, tenant validation and exact money preview calculations
- `*.controller.ts`: Express request handlers and response formatting
- `*.module.ts`: Express router factory using injected project middleware

## Copy location

Copy this folder into:

`apps/api/src/modules/finance/fee-structures/`

## Prerequisites

The additive finance Prisma patch must already be merged and migrated. This feature expects:

- `FeeStructure`, `FeeStructureTarget` and `FeeStructureLine`
- `FeeStructureStatus` and `FeeStructureTargetType`
- `FeeItem`
- the relation fields described in `finance-billing-integration-notes.md`
- the compound `Section @@unique([id, classId])` constraint

It also expects the existing School, SchoolMembership, SchoolSetting, Campus, AcademicSession, Term, Level, AcademicClass, Section, Program and Enrollment models from the school schema.

## Router registration

Mount the factory in the same place you register the fee category and fee item routers. The actual import path for middleware should match the project's existing files:

```ts
import { createFeeStructuresRouter } from "./modules/finance/fee-structures/fee-structures.module.js";

app.use(
  "/api/v1/finance/fee-structures",
  createFeeStructuresRouter({
    authenticate,
    requirePermission,
    validateBody,
    validateQuery,
  }),
);
```

Required existing permissions:

- `finance.fees.view`
- `finance.fees.manage`

The school ID and creator membership ID always come from `req.auth`; neither is accepted from request bodies.

## Endpoints

Base path: `/api/v1/finance/fee-structures`

| Method | Path | Permission | Purpose |
|---|---|---|---|
| GET | `/` | `finance.fees.view` | Paginated list and filters |
| GET | `/:id` | `finance.fees.view` | Retrieve structure with targets and lines |
| GET | `/:id/preview` | `finance.fees.view` | Estimate eligible students and billing total |
| POST | `/` | `finance.fees.manage` | Create a draft fee structure |
| PATCH | `/:id` | `finance.fees.manage` | Update a draft; targets/lines are replaced when supplied |
| POST | `/:id/publish` | `finance.fees.manage` | Revalidate references and publish draft |
| POST | `/:id/archive` | `finance.fees.manage` | Archive draft or active structure |

There is intentionally no DELETE endpoint. Financial configuration may later be referenced by invoices, so structures are archived instead of deleted.

## Create request example

Money and quantities are decimal strings. Replace all IDs with records belonging to the authenticated school.

```json
{
  "name": "Primary 1 — First Term 2026/2027",
  "code": "PRI1_2026_2027_T1",
  "description": "Standard first-term fees for Primary 1",
  "academicSessionId": "00000000-0000-4000-8000-000000000001",
  "termId": "00000000-0000-4000-8000-000000000002",
  "campusId": null,
  "effectiveFrom": "2026-09-01T00:00:00.000Z",
  "effectiveUntil": "2026-12-31T23:59:59.000Z",
  "targets": [
    {
      "targetType": "CLASS",
      "classId": "00000000-0000-4000-8000-000000000003"
    }
  ],
  "lines": [
    {
      "feeItemId": "00000000-0000-4000-8000-000000000004",
      "amount": "120000.00",
      "quantity": "1.000",
      "isMandatory": true,
      "dueDateOffsetDays": 14,
      "description": "First-term tuition"
    },
    {
      "feeItemId": "00000000-0000-4000-8000-000000000005",
      "amount": "5000.00",
      "quantity": "1.000",
      "isMandatory": true,
      "dueDateOffsetDays": 14,
      "description": "First-term examination fee"
    }
  ]
}
```

### Target rules

- `targets: []` means the structure applies to all eligible enrolments in the selected session/term (or the selected campus if `campusId` is set).
- `LEVEL` accepts `levelId`.
- `CLASS` accepts `classId`.
- `SECTION` accepts `classId` and `sectionId`; the service verifies the section belongs to that class and that the class belongs to the authenticated school.
- `PROGRAM` accepts `programId`.
- Multiple targets are OR scopes: a student matching any target is included.
- Do not send `schoolId` in targets; the server derives all tenant relation columns from authenticated context.

Campus restriction note: the current Enrollment model has no direct campus field. Therefore this initial implementation requires a campus-specific AcademicSession (`AcademicSession.campusId`) when `campusId` is selected. This prevents pretending that enrolments can be reliably filtered by campus when the current data model cannot prove it.

## Important business behaviour

1. A newly created structure is always `DRAFT`.
2. Only draft structures can be edited or published.
3. Academic session and term are immutable after draft creation. If they were selected incorrectly, archive the draft and create another.
4. A term must belong to the selected academic session.
5. Fee items must be active, undeleted, owned by the same school and use the same currency as the structure.
6. Currency is read from `SchoolSetting.currency`, falling back to `NGN`; clients cannot set a structure currency.
7. A fee item can occur only once in a structure.
8. Each target is checked against active records belonging to the authenticated school.
9. Publishing revalidates academic references, targets and fee items, preventing an old draft from publishing after a referenced record has been deactivated.
10. Published structures are immutable through this API. Archive and create a replacement draft to change an active schedule.
11. No target rows means school-wide (or campus-wide) applicability. If target rows exist, they are OR scopes.
12. Preview counts distinct active students with active enrolments in the selected session and, when set, selected term. It does not create invoices or receivables.
13. Preview line totals use integer minor-unit arithmetic and round half-up to two currency decimal places; no JavaScript floating-point money calculation is used.
14. The Enrollment model has no `schoolId`; preview joins through the student's `schoolId` and checks the class belongs to the authenticated school.

## Preview example

`GET /api/v1/finance/fee-structures/<id>/preview`

Example response data:

```json
{
  "feeStructureId": "...",
  "currencyCode": "NGN",
  "studentCount": 32,
  "perStudentTotal": "125000.00",
  "estimatedTotal": "4000000.00",
  "targets": [
    { "targetType": "CLASS", "targetName": "Primary 1" }
  ],
  "lines": [
    {
      "feeItemId": "...",
      "name": "Tuition Fee",
      "code": "TUITION",
      "quantity": "1.000",
      "unitAmount": "120000.00",
      "lineTotal": "120000.00",
      "mandatory": true
    }
  ],
  "note": "Preview is an estimate based on active enrolments. It is not an invoice and does not create a financial charge."
}
```

## List query example

`GET /api/v1/finance/fee-structures?status=DRAFT&academicSessionId=<uuid>&termId=<uuid>&page=1&pageSize=20`

Supported statuses: `DRAFT`, `ACTIVE`, `ARCHIVED`.

## Local verification

Run from the API workspace (or the repository root if Prisma/TypeScript scripts are configured there):

```powershell
npx prisma validate
npx prisma generate
npx tsc --noEmit
```

Then start the API and test the endpoints using a token belonging to the school whose academic and fee records you are using.

## Deliberate boundary before invoicing

This builder stores fee schedules and previews the eligible cohort. It does not generate invoices. The upcoming fee-calculation/invoicing work must implement deterministic precedence when multiple active structures contain the same fee item for overlapping targets, then snapshot the resolved line items into invoices. Do not treat the preview's estimate as a posted financial charge.
