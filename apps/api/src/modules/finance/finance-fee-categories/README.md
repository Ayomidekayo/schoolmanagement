# Fee Categories — Express + TypeScript + Prisma

This feature follows the supplied project convention:

- `*.schema.ts`: Zod request schemas
- `*.types.ts`: shared feature types and feature error
- `*.repository.ts`: tenant-scoped Prisma queries
- `*.service.ts`: business rules
- `*.controller.ts`: Express handlers and response formatting
- `*.module.ts`: Express router factory

## Routes

Mount the router at `/api/v1/finance/fee-categories`.

| Method | Path | Permission | Purpose |
|---|---|---|---|
| GET | `/` | `finance.fees.view` | List categories |
| GET | `/:id` | `finance.fees.view` | Get a category |
| POST | `/` | `finance.fees.manage` | Create a category |
| PATCH | `/:id` | `finance.fees.manage` | Update/deactivate a category |
| DELETE | `/:id` | `finance.fees.manage` | Soft-delete an unused category |

## Router registration

Because the exact filenames of the shared middleware were not supplied, inject the existing middleware when registering the router:

```ts
import { createFeeCategoriesRouter } from "./modules/finance/fee-categories/fee-categories.module.js";

// Import these from the actual middleware filenames in your project.
import { authenticate } from "./middleware/<your-auth-file>.js";
import { requirePermission } from "./middleware/<your-permission-file>.js";
import { validateBody, validateQuery } from "./middleware/<your-validation-file>.js";

app.use(
  "/api/v1/finance/fee-categories",
  createFeeCategoriesRouter({
    authenticate,
    requirePermission,
    validateBody,
    validateQuery,
  }),
);
```

Replace the illustrative middleware paths with the real filenames. No `schoolId` is accepted from the client: every query is scoped by `req.auth.schoolId`.

## Important behavior

- Category codes are normalised to uppercase.
- Category codes are unique within a school, including soft-deleted categories.
- Listing is paginated and can filter by `search` and `isActive`.
- A category with linked fee items cannot be deleted; deactivate it instead.
- Every repository query is scoped by the authenticated school.
- The model names/fields must exist in the merged Prisma schema patch: `FeeCategory` and its `feeItems` relation.

## Example create request

```json
{
  "name": "Tuition Fees",
  "code": "TUITION",
  "description": "Core tuition charges",
  "sortOrder": 1
}
```

## Example list request

`GET /api/v1/finance/fee-categories?search=tuition&isActive=true&page=1&pageSize=20`

## Permissions

Ensure these exact permission names are registered in your platform permission seed and granted to the appropriate school roles:

- `finance.fees.view`
- `finance.fees.manage`
