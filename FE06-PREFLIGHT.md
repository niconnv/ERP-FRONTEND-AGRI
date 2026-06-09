# FE06-00 PREFLIGHT AUDIT — JARVIS

**Date:** 2026-06-09
**Workdir:** D:/Aplications/ERP/frontend
**Source root:** app/

## ASSET INVENTORY

| Path | Lines | Status |
|---|---|---|
| app/components/table/DataTable.vue | 313 | vanilla Vue — no TanStack |
| app/components/table/data-table.types.ts | 26 | column/sort/pagination types |
| app/composables/useApi.ts | 85 | ofetch + auth refresh |
| app/composables/usePermission.ts | 16 | RBAC mirror |
| app/stores/auth.ts | 259 | login/refresh/logout |
| app/utils/format.ts | 138 | money, date, noInduk |
| app/pages/sdm/persons.vue | 86 | HARDCODED 3 rows |

## TANSTACK STATUS

| Package | Version | Installed | Used |
|---|---|---|---|
| @tanstack/vue-table | ^8.21.3 | ✅ | ❌ |
| @tanstack/vue-virtual | ^3.13.28 | ✅ | ❌ |

## BACKEND API

| Endpoint | Method | Verified |
|---|---|---|
| /api/v1/core/auth/login | POST | ✅ admin/Admin#12345/TenantID 1 |
| /api/v1/sdm/persons | GET | ✅ pagination: limit, offset, search, total, hasMore |

## GAPS → FE06 TASKS

1. **FE06-01 useDataTable** — composable wrapping TanStack + useApi
2. **FE06-02 Upgrade DataTable** — replace vanilla with TanStack-powered
3. **FE06-03 Pagination** — separate component with page numbers
4. **FE06-04 Virtual Scroll** — TanStack Virtual for large datasets
5. **FE06-05 Column Filter** — search/filter per column
6. **FE06-06 Column Visibility** — toggle + persist to localStorage
7. **FE06-07 SDM /persons** — wire real API, remove seed data
8. **FE06-08 Verify** — typecheck + build + route smoke
9. **FE06-09 Report** — checkpoint + handoff

## KEY ARCHITECTURE NOTES

- useApi already handles Bearer token auto-refresh — composable can call it directly
- backend pagination uses offset-based (not cursor) — TanStack pagination mode "client" or manual
- auth store has `can()` for RBAC — FE06-07 must keep permission guard
- CSS vars defined in main.css — DataTable already uses them, keep consistent
- Nuxt 4 app/ directory structure — no pages/ migrations needed
