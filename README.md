<div align="center">

# ERAWFlow
### Enterprise Resource & Approval Workflow Engine

*A high-performance, secure, and clean-architecture multi-stage approval workflow engine for enterprise resource management.*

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

## The Scenario (โจทย์ปัญหา)

บริษัทมีพนักงาน **150 คน** ประสบปัญหาการดำเนินงานภายในล่าช้า เนื่องจาก:

- การขอเบิกจ่ายเงินงบประมาณโครงการ (**Expense Claims**)
- การขอจัดซื้อจัดจ้าง (**Procurement Requests**)

ยังคงใช้การส่งอีเมลหรือเซ็นเอกสารกระดาษ ส่งผลให้:

> ตรวจสอบสถานะยาก · ข้อมูลตกหล่น · ไม่มีประวัติการอนุมัติ (Audit Trail) ที่ชัดเจน

ระบบ **ERAWFlow** จึงถูกสร้างขึ้นเพื่อเปลี่ยนกระบวนการนี้ให้เป็น **ดิจิทัล 100%** โดยเน้น *ความยืดหยุ่นของสายอนุมัติ* ตามโครงสร้างองค์กร และ *ความคุ้มครองด้านความปลอดภัย* ของข้อมูลทางการเงิน

---

## Business Requirements

ระบบจะถูกแบ่งออกเป็น **4 โมดูลหลัก** ที่เชื่อมโยงกันอย่างเหนียวแน่น เพื่อโชว์ความสัมพันธ์ของข้อมูล (Data Relationship) ที่ซับซ้อน

### 1. Organization & Access Control
> โมดูลโครงสร้างองค์กรและสิทธิ์

- **Hierarchical Management** — รองรับโครงสร้างสายบังคับบัญชาแบบลำดับขั้น (Manager → Employee) เพื่อใช้ในการวิ่งของ Workflow อัตโนมัติ
- **Granular RBAC (Role-Based Access Control)** — แบ่งสิทธิ์ออกเป็นคู่สิทธิ์ (Permission Matrix):

  | Permission         | ผู้มีสิทธิ์                                                |
  | :----------------- | :-------------------------------------------------------- |
  | `Request:Create`   | พนักงานทุกคน                                                |
  | `Request:Approve`  | Manager หรือ Executive เท่านั้น                              |
  | `Finance:Process`  | ฝ่ายบัญชี/การเงิน (จ่ายเงินหลังจากอนุมัติครบแล้ว)              |

- **Session Security** — Angular ปิดกั้นเมนู/ปุ่มกดทันทีหาก User ไม่มี Permission และ C# API ต้อง **Double Check** ที่ฝั่ง Server เสมอ

### 2. Request Submission Lifecycle
> โมดูลการสร้างและยื่นคำขอ

- **Dynamic Validation Rules**
  - ยอดเงินรวม (Amount) ต้อง `> 0` และ `<= 1,000,000 บาท`
  - ต้องระบุเหตุผลความจำเป็น
  - อัปโหลดไฟล์แนบ (ใบเสร็จ PDF/JPG) ประกอบการพิจารณาได้
- **Draft & Edit Mode** — เซฟเป็น `Draft` กลับมาแก้ไขได้ แต่เมื่อ `Submitted` แล้วจะ **ล็อก** ข้อมูลดิบเพื่อป้องกันการทุจริต

### 3. The Workflow & Escalation Engine
> สมองกลคุมสายอนุมัติ — **Core Value** ที่ใช้โชว์ Logic ฝั่ง C#

**Tiered Approval Matrix** — สายการอนุมัติแปรผันตามวงเงินและตำแหน่ง:

| วงเงิน (บาท)            | สายอนุมัติ                                                 |
| :---------------------- | :--------------------------------------------------------- |
| `≤ 10,000`              | Line Manager ➜ ✅                                          |
| `10,001 – 50,000`       | Line Manager ➜ Department Head ➜ ✅                       |
| `> 50,000`              | Line Manager ➜ Department Head ➜ CFO / Executive ➜ ✅     |

**State Machine Transition** — สถานะของตั๋วคำขอต้องขยับตามลำดับขั้น:

```
Draft → Pending Manager → Pending Head → Approved
                                       ↘
                                         Rejected (ระบุเหตุผลเสมอ)
```

> หากขั้นตอนใดกด `Rejected` คำขอจะตกไปอยู่สถานะ **ยุติทันที** และต้องระบุ "เหตุผลที่ปฏิเสธ"

### 4. Audit & Compliance Dashboard
> โมดูลการตรวจสอบและการเงิน

- **Tamper-proof Audit Trail** — ทุก Action (กดส่ง / อนุมัติ / ปฏิเสธ / โอนเงินสำเร็จ) บันทึกลงตาราง `AuditLogs` อัตโนมัติ พร้อมข้อมูล:
  - `Timestamp`, `UserId`, `ActionType`, `OldValue`, `NewValue`
  - ห้ามลบหรือแก้ไข Log เด็ดขาด (**Soft-Delete Only**)
- **Executive Metrics Dashboard** — หน้าแรกแสดงผลสถิติในรูปแบบกราฟ:
  - จำนวนคำขอที่รอดำเนินการ (Pending Tasks) ของตัวเอง
  - ยอดรวมงบประมาณที่อนุมัติในเดือนปัจจุบัน **แยกตามแผนก** (Angular Data Visualisation × C# `GroupBy` LINQ Query)

---

## Solution Structure

โครงสร้าง Solution ที่สร้างด้วย **Visual Studio.NET 2026**

```
EnterpriseApprovalSystem/
│
├── 1.Domain/                         # แกนกลางของระบบ (ไม่มี Dependency ผูกกับใครเลย)
│   ├── Entities/                     # ตัวแทนของตารางใน Database (Rich Domain Models)
│   │   ├── Employee.cs
│   │   ├── ApprovalRequest.cs        # เก็บ State ของคำขอ (Draft, Pending, Approved)
│   │   └── ApprovalRule.cs           # เงื่อนไขการอนุมัติ (วงเงินเกิน 50,000 ต้องผ่านใคร)
│   ├── Enums/
│   │   └── RequestStatus.cs          # Draft, Pending, Approved, Rejected
│   └── Exceptions/                   # Custom Domain Exceptions
│
├── 2.Application/                    # ตัวคุมกฎ Business Logic (รู้จักแค่ Domain)
│   ├── Common/
│   │   ├── Behaviors/                # MediatR Pipeline Behaviors (Logging, Validation)
│   │   ├── Interfaces/               # สัญญาเปิดช่องให้ Infrastructure มาต่อปลั๊ก
│   │   │   ├── IApplicationDbContext.cs
│   │   │   ├── ICurrentUserService.cs
│   │   │   └── IDateTime.cs
│   │   └── Models/                   # DTOs ส่วนกลาง
│   └── ApprovalRequests/             # แบ่งโฟลเดอร์ตาม Feature (CQRS Pattern)
│       ├── Commands/                 # ส่วนที่เขียน/แก้ไขข้อมูล (Write)
│       │   ├── CreateRequest/
│       │   │   ├── CreateRequestCommand.cs
│       │   │   ├── CreateRequestCommandValidator.cs   # FluentValidation
│       │   │   └── CreateRequestCommandHandler.cs     # ตรรกะ Workflow อยู่ที่นี่
│       │   └── ApproveRequest/
│       │       └── ApproveRequestCommand.cs
│       └── Queries/                  # ส่วนที่อ่านข้อมูลอย่างเดียว (Read)
│           ├── GetRequestsWithPagination/
│           └── GetRequestDetail/
│
├── 3.Infrastructure/                 # ส่วนต่อประสานกับโลกภายนอก (DB, Email, External API)
│   ├── Persistence/                  # การคุ้มครองและเข้าถึงข้อมูล
│   │   ├── ApplicationDbContext.cs   # Entity Framework Core Context
│   │   ├── Configurations/           # Fluent API (ความสัมพันธ์ของตาราง, Index)
│   │   └── Migrations/
│   ├── Identity/                     # ระบบความปลอดภัยและสิทธิ์
│   │   ├── IdentityService.cs
│   │   └── CurrentUserService.cs     # แกะข้อมูล User จาก JWT Token
│   └── Services/                     # เครื่องมือภายนอก
│       ├── DateTimeService.cs
│       └── EmailNotificationService.cs   # ส่งเมลแจ้งผู้อนุมัติคนถัดไป
│
└── 4.WebApi/                         # ประตูหน้าด่าน (รับ HTTP Request / คืน Response)
    ├── Controllers/                  # ตัวรับงาน (สั้นกระชับ — ส่งต่อให้ MediatR)
    │   ├── ApiControllerBase.cs
    │   ├── AuthController.cs
    │   └── ApprovalRequestsController.cs
    ├── Middleware/
    │   └── GlobalExceptionMiddleware.cs   # ดักจับ Error → RFC 7807 Standard
    ├── Program.cs                    # จุดเริ่มต้น + DI Registration
    └── appsettings.json
```

---

## Layer Responsibilities

เมื่อพนักงานกด **"ยื่นคำขออนุมัติ"** จากหน้าจอ Angular แต่ละ Layer ใน .NET จะสอดประสานกันทำงานดังนี้

### Domain Layer
> แกนกลางจิตวิญญาณของระบบ

**หน้าที่:** เก็บกฎทางธุรกิจพื้นฐานที่ไม่มีวันเปลี่ยนแปลงตามเทคโนโลยี (Enterprise Business Rules) ประกอบด้วย Entities และ Enums

**ตัวอย่างในโปรเจค:** `ApprovalRequest.cs` มี Method `.Approve()` หรือ `.Reject()` ที่เช็กตรรกะในตัวเอง — *"ถ้าสถานะปัจจุบันไม่ได้เป็น Pending จะมากดอนุมัติไม่ได้"* (ป้องกันข้อมูลเพี้ยนตั้งแต่ระดับโมเดล)

### Application Layer
> สมองกลผู้คุม Workflow

**หน้าที่:** เป็นที่อยู่ของ Business Logic ทั้งหมด และร้อยเรียงกระบวนการทำงาน (Use Cases) ด้วย **CQRS Pattern (MediatR)** เพื่อแยกโค้ดสั่งการ (Command) ออกจากโค้ดดึงข้อมูล (Query)

**ตัวอย่างในโปรเจค:** เมื่อ `CreateRequestCommandHandler` ได้รับข้อมูล จะทำงานตามลำดับ:

1. ถาม `IDateTime` ว่าเวลาปัจจุบันคือเมื่อใด
2. สร้าง `ApprovalRequest` ตัวใหม่
3. คำนวณหา **"ผู้มีอำนาจอนุมัติคนแรก"** ตามเงื่อนไขวงเงิน
4. บันทึกผ่าน `IApplicationDbContext` *(ไม่รู้เลยว่าเบื้องหลังเป็น SQL Server หรือ Oracle)*
5. สั่งส่ง Email แจ้งผู้อนุมัติคนถัดไป

### Infrastructure Layer
> แรงงานผู้เชื่อมต่อโลกภายนอก

**หน้าที่:** จัดการงาน Technical ที่ต้องคุยกับซอฟต์แวร์/ฮาร์ดแวร์ภายนอก โดย **Implement** ตาม Interfaces ที่ Application Layer ทิ้งไว้ให้

**ตัวอย่างในโปรเจค:**
- `ApplicationDbContext` (EF Core) → เชื่อมต่อ SQL Server จริง
- `EmailNotificationService` → ต่อ SMTP Server หรือ SendGrid
- ระบบจัดการสิทธิ์การเข้าถึงข้อมูล (Identity)

### WebApi Layer
> ยามหน้าประตูเมือง

**หน้าที่:** รับ Request จาก Angular ตรวจสอบ Format เบื้องต้น ส่งต่อให้ Application Layer แล้วแพ็คผลลัพธ์เป็น HTTP Response (`200 OK`, `400 BadRequest`, `401 Unauthorized`)

**ตัวอย่างในโปรเจค:** `ApprovalRequestsController` มีโค้ดสั้นมาก (2–3 บรรทัด/API) เพราะเพียงรับ JSON แล้วสั่ง `_mediator.Send(command)` ทันที พร้อม `GlobalExceptionMiddleware` คอยดักจับ Error ที่ Application Layer พ่นออกมา แล้วแปลงเป็น HTTP Response ที่อ่านเข้าใจง่ายฝั่ง Angular

---

<div align="center">

**ERAWFlow** — *Built with Clean Architecture · Powered by .NET 10 & Angular 21*

</div>
