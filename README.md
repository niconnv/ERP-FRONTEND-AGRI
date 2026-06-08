# ERP Agri — Frontend

Frontend aplikasi ERP Perkebunan Kelapa Sawit (rebuild dari sistem legacy PHP/OWL).

Backend: https://github.com/niconnv/ERP-BACKEND-AGRI (Golang modular monolith, REST API `/api/v1/...`)

## Tech Stack (FINAL — keputusan arsitektur)

| Area | Pilihan |
|------|---------|
| Framework | **Nuxt 3** (SPA mode, `ssr: false`) |
| Styling | **Tailwind CSS** (utility-first, density control) |
| Design System | **Custom-built** (compact/data-dense ERP, TIDAK pakai template) |
| Table | **TanStack Table** (sort, filter, group, paginate, virtual scroll) |
| Virtual scroll | **TanStack Virtual** (data besar) |
| UI Primitives | **Radix Vue** (dropdown, dialog, tooltip, popover) |
| Form | **FormKit** (handling + validation) |
| Charts | **ECharts** (dashboard, visualisasi) |
| Utils | **VueUse** (composables) |
| State | **Pinia** |

## Design System — Compact / Data-Dense

Referensi visual: density level ala Droplet (compact, data-dense ERP).

- Font: 12-13px tabel, 14px heading
- Row height: 32-36px
- Spacing: 4px base, padding compact
- Sidebar: narrow (~220px)
- Responsive: support tablet & handphone (bukan APK terpisah)

## Arsitektur

- Frontend SPA terpisah dari backend, komunikasi via REST API
- Auth: JWT Bearer (access 24h + refresh 7d)
- RBAC enforcement: server-side; UI hanya gating tampilan
- Multi-tenant ready (tenant_id = PT, di bawah 1 holding)

## Prinsip Kode

- Clean code, komentar in-code yang jelas untuk kemudahan maintenance
- Naming konsisten dengan backend module code (sdm, kbn, acc, dll)

## Status

🚧 Phase frontend sedang dikerjakan. Repo diinisialisasi sebagai fondasi.
