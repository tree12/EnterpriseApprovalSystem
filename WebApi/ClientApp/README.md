# ERAWFlow — Angular Client

Angular 21 front-end for the ERAWFlow approval workflow engine.
Talks to the ASP.NET Web API in [`../`](../) over JWT + JSON.

## Tech

- **Angular 21** — standalone components, signals, new control-flow (`@if` / `@for` / `@switch`), `inject()`
- **TailwindCSS 3** — utility classes; reusable intent classes in [`src/styles.scss`](src/styles.scss)
- **ng2-charts + Chart.js** — dashboard visualisation
- **TypeScript 5.9** — strict mode

## Quick start

```bash
cd WebApi/ClientApp
npm install
npm start            # http://localhost:4200, calls https://localhost:7264/api
```

The dev server reads [`src/environments/environment.development.ts`](src/environments/environment.development.ts);
production builds use [`src/environments/environment.ts`](src/environments/environment.ts).

Make sure the backend is running first — `dotnet run --project ../WebApi` —
and that CORS in [`../appsettings.json`](../appsettings.json) allows
`http://localhost:4200` (it does by default).

## Demo accounts (seeded)

Password for everyone: `P@ssw0rd!`

| Email                          | Role / Permissions               |
| :----------------------------- | :------------------------------- |
| `cfo@erawflow.local`           | Executive · Admin (full access)  |
| `head.eng@erawflow.local`      | Department Head                  |
| `manager.eng@erawflow.local`   | Line Manager                     |
| `finance@erawflow.local`       | Finance (process payments)       |
| `dev1@erawflow.local`          | Employee (can create / view)     |

## Project structure

The codebase is split into three concentric layers — **core**, **shared**, and **features** —
to maximise cohesion within each folder and minimise cross-folder dependencies.

```
src/app/
├── core/                      # singletons; no UI
│   ├── auth/                  # AuthService (token + user), guards, JWT interceptor
│   ├── http/                  # error interceptor
│   ├── notification/          # NotificationService (toast pub/sub)
│   └── models/                # DTOs / enums — mirror the C# backend 1:1
│
├── shared/                    # reusable UI; importable by any feature
│   ├── layout/                # ShellComponent + SidebarComponent + TopbarComponent
│   ├── components/            # status-badge, pagination, loading-spinner, …
│   ├── directives/            # [hasPermission]
│   ├── pipes/                 # thaiCurrency, requestStatusLabel, requestTypeLabel
│   └── notification/          # <app-notification-host>
│
└── features/                  # bounded contexts; each owns its api + pages
    ├── auth/                  # LoginPage
    ├── dashboard/             # DashboardPage + metric/chart components + DashboardApi
    ├── approval-requests/     # list, detail, form pages + workflow / attachment components
    └── audit-logs/            # AuditLogsPage + AuditLogsApi
```

### Dependency rule

```
features → shared → core
       └─────────→ core
```

`core/` never imports from `shared/` or `features/`.
`shared/` never imports from `features/`.
Features may import freely from `core/` and `shared/`, but **never from each other**.

## Routing map

| URL                       | Component               | Guards                                            |
| :------------------------ | :---------------------- | :------------------------------------------------ |
| `/login`                  | `LoginPage`             | —                                                 |
| `/dashboard`              | `DashboardPage`         | `authGuard` + `Dashboard:View`                    |
| `/requests`               | `RequestListPage` (Mine)               | `authGuard`                        |
| `/requests/inbox`         | `RequestListPage` (PendingMyApproval)  | `authGuard` + `Request:Approve`    |
| `/requests/all`           | `RequestListPage` (All)                | `authGuard` + Approve / Finance    |
| `/requests/new`           | `RequestFormPage` (create)             | `authGuard` + `Request:Create`     |
| `/requests/:id`           | `RequestDetailPage`                    | `authGuard`                        |
| `/requests/:id/edit`      | `RequestFormPage` (edit draft)         | `authGuard` + `Request:Create`     |
| `/audit`                  | `AuditLogsPage`                        | `authGuard` + `Audit:View`         |

The empty path `/` redirects to `/requests` — a permission-free landing page
that every authenticated user can reach. Roles without `Dashboard:View`
(e.g. plain Employees) are not bounced into a redirect loop on first load.

## Key design decisions

- **Standalone components everywhere** — no NgModules. Each component declares its own imports.
- **Signals for state** — `AuthService`, `NotificationService`, every page — no manual subscription bookkeeping.
- **One API service per feature** (`*.api.ts`) — calls `HttpClient` directly with `${environment.apiBaseUrl}/...`. No wrapper layer.
- **The error interceptor handles every HTTP failure** — 401 → log out, 403 → toast, 4xx → toast `detail`, 5xx → generic toast. Feature code only handles the *successful* path.
- **The `[hasPermission]` directive is a UI affordance, not a security check** — the API always re-validates on every request.
- **URL is the source of truth for list filters** — page number and status filter live in `?page=…&status=…` so views are bookmarkable.
- **No utility unless reused 3+ times** — single-use helpers are inlined; cross-cutting helpers (toast service, label pipes used by multiple screens) earn their own files.
- **Explicit over clever** — `if/else` over nested ternaries, direct `HttpClient` calls over a generic API wrapper, plain `localStorage` calls in `AuthService` instead of a single-use storage service.

## Build

```bash
npm run build        # outputs to dist/erawflow-client/
```

For production deployment, copy the contents of `dist/erawflow-client/browser/`
into the WebApi's `wwwroot/` (or serve it from a separate CDN / static host).
