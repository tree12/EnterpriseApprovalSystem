<div align="center">

# ERAWFlow
### Enterprise Resource & Approval Workflow Engine

*A high-performance, secure, clean-architecture multi-stage approval workflow engine for enterprise resource management.*

[![.NET](https://img.shields.io/badge/.NET-10.0-512BD4?style=flat-square&logo=dotnet)](https://dotnet.microsoft.com/)
[![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=flat-square&logo=angular)](https://angular.io/)
[![SQL Server](https://img.shields.io/badge/SQL%20Server-2022-CC2927?style=flat-square&logo=microsoftsqlserver)](https://www.microsoft.com/en-us/sql-server)
[![Architecture](https://img.shields.io/badge/Architecture-Clean-success?style=flat-square)](#)
[![License](https://img.shields.io/badge/License-Proprietary-blue?style=flat-square)](#)

</div>

---

## Tech Stack

| Layer        | Technology                          |
| :----------- | :---------------------------------- |
| **Backend**  | ASP.NET Web API v10                 |
| **Frontend** | Angular v21                         |
| **Database** | SQL Server 2022 Express Edition     |
| **Patterns** | Clean Architecture · CQRS · MediatR |

---

## The Scenario

A company of **150 employees** struggles with slow internal operations because:

- **Expense Claims** for project budgets
- **Procurement Requests** for goods and services

are still circulated via email or paper sign-offs, which leads to:

> Hard-to-track status · Missing information · No clear audit trail of approvals

**ERAWFlow** was built to turn this process into a **100% digital** workflow, with emphasis on *flexible approval chains* that mirror the organisation structure, and *strong security guarantees* for financial data.

---

## Business Requirements

The system is split into **four tightly-integrated modules** that demonstrate complex data relationships across the organisation.

### 1. Organization & Access Control

- **Hierarchical Management** — supports a manager → employee reporting chain that drives automatic workflow routing.
- **Granular RBAC (Role-Based Access Control)** — permissions are modelled as a fine-grained matrix:

  | Permission         | Who holds it                                                  |
  | :----------------- | :------------------------------------------------------------ |
  | `Request:Create`   | Every employee                                                |
  | `Request:Approve`  | Managers and Executives only                                  |
  | `Finance:Process`  | Finance / accounting team (pays out after all approvals pass) |

- **Session Security** — the Angular UI hides menus and disables buttons the moment the user lacks the required permission, and the C# API **always re-checks server-side** as a defence-in-depth measure.

### 2. Request Submission Lifecycle

- **Dynamic Validation Rules**
  - Amount must be `> 0` and `<= 1,000,000 THB`
  - A justification is mandatory
  - Supporting documents (PDF/JPG receipts) can be attached
- **Draft & Edit Mode** — incomplete requests can be saved as `Draft` and edited freely, but once `Submitted` the raw data is **locked** to prevent tampering.

### 3. The Workflow & Escalation Engine

> The heart of the system — where the interesting C# logic lives.

**Tiered Approval Matrix** — the approval chain scales with the requested amount:

| Amount (THB)            | Approval Chain                                              |
| :---------------------- | :---------------------------------------------------------- |
| `≤ 10,000`              | Line Manager ➜ ✅                                            |
| `10,001 – 50,000`       | Line Manager ➜ Department Head ➜ ✅                         |
| `> 50,000`              | Line Manager ➜ Department Head ➜ CFO / Executive ➜ ✅       |

**State Machine Transitions** — request states move forward strictly in order:

```
Draft → Pending Manager → Pending Head → Approved
                                       ↘
                                         Rejected (reason always required)
```

> Once any step is `Rejected`, the request **terminates immediately** and the rejection reason must be recorded.

### 4. Audit & Compliance Dashboard

- **Tamper-proof Audit Trail** — every action (submit / approve / reject / pay) writes a row into `AuditLogs` automatically, capturing:
  - `Timestamp`, `UserId`, `ActionType`, `OldValue`, `NewValue`
  - Log entries can NEVER be deleted or edited (**append-only / soft-delete only**)
- **Executive Metrics Dashboard** — the home screen shows live statistics:
  - Pending tasks assigned to the current user
  - Total budget approved this month, **broken down by department** (Angular data visualisation × C# `GroupBy` LINQ query)

---

## Solution Structure

Generated with **Visual Studio.NET 2026**.

```
EnterpriseApprovalSystem/
│
├── 1.Domain/                         # Core of the system — depends on nothing
│   ├── Entities/                     # Tables represented as rich domain models
│   │   ├── Employee.cs
│   │   ├── ApprovalRequest.cs        # Carries state (Draft, Pending, Approved, …)
│   │   └── ApprovalRule.cs           # Approval rules (e.g. > 50,000 needs whom)
│   ├── Enums/
│   │   └── RequestStatus.cs          # Draft, Pending, Approved, Rejected
│   └── Exceptions/                   # Custom domain exceptions
│
├── 2.Application/                    # Business logic — knows only Domain
│   ├── Common/
│   │   ├── Behaviors/                # MediatR pipeline behaviors (Logging, Validation)
│   │   ├── Interfaces/               # Contracts the Infrastructure layer plugs into
│   │   │   ├── IApplicationDbContext.cs
│   │   │   ├── ICurrentUserService.cs
│   │   │   └── IDateTime.cs
│   │   └── Models/                   # Shared DTOs
│   └── ApprovalRequests/             # One folder per feature (CQRS pattern)
│       ├── Commands/                 # Write side
│       │   ├── CreateRequest/
│       │   │   ├── CreateRequestCommand.cs
│       │   │   ├── CreateRequestCommandValidator.cs   # FluentValidation
│       │   │   └── CreateRequestCommandHandler.cs     # Workflow logic lives here
│       │   └── ApproveRequest/
│       │       └── ApproveRequestCommand.cs
│       └── Queries/                  # Read side (read-only)
│           ├── GetRequestsWithPagination/
│           └── GetRequestDetail/
│
├── 3.Infrastructure/                 # Connects to the outside world (DB, Email, External API)
│   ├── Persistence/                  # Data access
│   │   ├── ApplicationDbContext.cs   # Entity Framework Core context
│   │   ├── Configurations/           # Fluent API (relationships, indexes)
│   │   └── Migrations/
│   ├── Identity/                     # Security and authorisation
│   │   ├── IdentityService.cs
│   │   └── CurrentUserService.cs     # Extracts the user from the JWT
│   └── Services/                     # External integrations
│       ├── DateTimeService.cs
│       └── EmailNotificationService.cs   # Notifies the next approver by email
│
└── 4.WebApi/                         # The front door (HTTP request → response)
    ├── Controllers/                  # Thin — they just forward to MediatR
    │   ├── ApiControllerBase.cs
    │   ├── AuthController.cs
    │   └── ApprovalRequestsController.cs
    ├── Middleware/
    │   └── GlobalExceptionMiddleware.cs   # Turns errors into RFC 7807 responses
    ├── Program.cs                    # Composition root + DI registration
    └── appsettings.json
```

---

## Layer Responsibilities

What happens when an employee clicks **"Submit Request"** in the Angular UI — and how each .NET layer plays its part:

### Domain Layer

**Responsibility:** holds the enterprise business rules that never change because of technology (Entities and Enums).

**In this project:** `ApprovalRequest.cs` exposes `.Approve()` and `.Reject()` methods that self-validate — *"if the current status is not Pending, this approval is impossible"* — preventing inconsistent state at the model level.

### Application Layer

**Responsibility:** owns all the business logic and orchestrates use cases via the **CQRS pattern (MediatR)**, keeping write code (Commands) cleanly separated from read code (Queries).

**In this project:** when `CreateRequestCommandHandler` receives a request it:

1. Asks `IDateTime` for the current time
2. Constructs a new `ApprovalRequest`
3. Resolves the **first authorised approver** based on the amount tier
4. Persists via `IApplicationDbContext` — *unaware whether the backend is SQL Server or Oracle*
5. Triggers an email to the next approver

### Infrastructure Layer

**Responsibility:** handles all the technical work that talks to external software and hardware. It **implements** the interfaces the Application layer declares.

**In this project:**
- `ApplicationDbContext` (EF Core) → actually talks to SQL Server
- `EmailNotificationService` → wires up SMTP or SendGrid
- Identity service for authentication and authorisation

### WebApi Layer

**Responsibility:** the surface that the Angular client talks to. Accepts requests, performs basic shape validation, forwards to the Application layer, and packs the result back into an HTTP response (`200 OK`, `400 BadRequest`, `401 Unauthorized`).

**In this project:** `ApprovalRequestsController` is intentionally tiny — each action is 2–3 lines that receive JSON and dispatch `_mediator.Send(command)`. `GlobalExceptionMiddleware` catches anything the Application layer throws and converts it into a human-readable HTTP response the Angular client can act on.

---

<div align="center">

**ERAWFlow** — *Built with Clean Architecture · Powered by .NET 10 & Angular 21*

</div>
