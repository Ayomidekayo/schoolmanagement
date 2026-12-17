# Fee Items — Express + TypeScript + Prisma

This feature follows the supplied backend conventions:

- `*.schema.ts`: Zod request validation
- `*.types.ts`: inferred input types and feature error
- `*.repository.ts`: tenant-scoped Prisma queries
- `*.service.ts`: business rules and validation
- `*.controller.ts`: Express request handlers and response formatting
- `*.module.ts`: Express router factory

## Files

Copy this folder to:

`apps/api/src/modules/finance/fee-items/`

## Routes

Mount the router at `/api/v1/finance/fee-items`.

| Method | Path | Permission | Purpose |
|---|---|---|---|
| GET | `/` | `finance.fees.view` | Paginated fee-item list and filters |
| GET | `/:id` | `finance.fees.view` | Retrieve one fee item |
| POST | `/` | `finance.fees.manage` | Create a fee item |
| PATCH | `/:id` | `finance.fees.manage` | Update or deactivate a fee item |
| DELETE | `/:id` | `finance.fees.manage` | Soft-delete an unused fee item |

## Router registration

Use the same middleware imports and route registration approach as the Fee Categories feature. The factory accepts the existing middleware rather than assuming middleware filenames:

```ts
import { createFeeItemsRouter } from "./modules/finance/fee-items/fee-items.module.js";

app.use(
  "/api/v1/finance/fee-items",
  createFeeItemsRouter({
    authenticate,
    requirePermission,
    validateBody,
    validateQuery,
  }),
);
```

The `schoolId` always comes from `req.auth.schoolId`; clients cannot provide or override it.

## Create request example

Money is sent as a decimal **string**, not a JavaScript number, to avoid floating-point rounding:

```json
{
  "categoryId": "00000000-0000-4000-8000-000000000001",
  "name": "Tuition Fee",
  "code": "TUITION",
  "description": "Core tuition charge for the academic period",
  "defaultAmount": "120000.00",
  "billingFrequency": "PER_TERM",
  "billingParty": "STUDENT",
  "isMandatory": true,
  "isRefundable": false,
  "allowDiscount": true
}
```

The category ID above is illustrative; use an actual active category ID from the same school.

## List query example

`GET /api/v1/finance/fee-items?search=tuition&categoryId=<uuid>&billingFrequency=PER_TERM&billingParty=STUDENT&isActive=true&page=1&pageSize=20`

Supported billing frequencies:

- `ONE_TIME`
- `PER_TERM`
- `PER_SESSION`
- `MONTHLY`
- `ANNUAL`
- `CUSTOM`

Supported billing parties:

- `STUDENT`
- `PARENT`

## Important behaviour

- Fee item codes are uppercased and unique per school, including soft-deleted records.
- Category must be active, not deleted, and belong to the authenticated school.
- Currency is derived from `SchoolSetting.currency`, falling back to NGN when the school has no settings row. The client cannot set a different fee-item currency.
- Money values are passed to Prisma as decimal strings.
- Listing and every lookup are scoped by `schoolId`.
- A fee item with fee-structure lines, student overrides, concessions or invoice lines cannot be deleted. Deactivate it instead to preserve financial history.
- Deactivation does not rewrite existing invoices or historic records.

## Prisma requirements

The merged schema must contain the supplied `FeeItem` model with these fields and relations:

- `schoolId`, `categoryId`, `name`, `code`, `description`
- `defaultAmount`, `currencyCode`, `billingFrequency`, `billingParty`
- `isMandatory`, `isRefundable`, `allowDiscount`, `isActive`, `isDeleted`
- relations to `School`, `FeeCategory`, `FeeStructureLine`, `StudentFeeOverride`, `FeeConcession` and `InvoiceLine`

It also expects the corresponding `FeeBillingFrequency` and `FeeBillingParty` enums and the relation fields described in the schema integration notes.

## Permissions

The router uses the same two fee permissions as Fee Categories:

- `finance.fees.view`
- `finance.fees.manage`

No new permission codes are required for this feature.

## Local verification

After copying the folder and confirming the Prisma patch has been merged:

```powershell
npx prisma validate
npx prisma generate
npx tsc --noEmit
```

Run these from the API workspace if that is where your TypeScript configuration lives; otherwise use the repository's normal workspace command.
